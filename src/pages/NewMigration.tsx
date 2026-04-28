import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ipc } from '../lib/ipc'

interface Pair {
  id: string
  name: string
  source: { framework: string; version: string }
  target: { framework: string; version: string }
  status: 'stable' | 'beta' | 'experimental'
  description?: string
}

interface Detection {
  language: string | null
  framework: string | null
  version: string | null
  files: number
  hints: string[]
}

export function NewMigration() {
  const nav = useNavigate()
  const [sourcePath, setSourcePath] = useState('')
  const [targetPath, setTargetPath] = useState('')
  const [pairs, setPairs] = useState<Pair[]>([])
  const [selectedPair, setSelectedPair] = useState<string>('')
  const [detection, setDetection] = useState<Detection | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    ipc.listPairs().then(setPairs)
  }, [])

  async function pickSource() {
    const p = await ipc.pickFolder()
    if (!p) return
    setSourcePath(p)
    const det = (await ipc.detectProject(p)) as Detection
    setDetection(det)
  }

  async function pickTarget() {
    const p = await ipc.pickFolder()
    if (p) setTargetPath(p)
  }

  async function start() {
    if (!sourcePath || !targetPath || !selectedPair) return
    setBusy(true)
    try {
      const res = (await ipc.startMigration({ sourcePath, pair: selectedPair, targetPath })) as { id: string }
      nav(`/migrations/${res.id}`)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <h1>New migration</h1>
      <p className="subtitle">Pick a source project, a target framework pair, and an output folder.</p>

      <div className="card">
        <div style={{ marginBottom: 12 }}>
          <div className="label" style={{ color: 'var(--text-dim)', fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 }}>
            Source project folder
          </div>
          <div className="row">
            <input className="input" value={sourcePath} placeholder="C:\path\to\project" readOnly />
            <button className="btn-ghost btn" onClick={pickSource}>Browse…</button>
          </div>
          {detection && (
            <div className="detect-result">
              <div className="row" style={{ gap: 24 }}>
                <div><div className="label">Language</div>{detection.language ?? '—'}</div>
                <div><div className="label">Framework</div>{detection.framework ?? '—'}</div>
                <div><div className="label">Version</div>{detection.version ?? '—'}</div>
                <div><div className="label">Files</div>{detection.files}</div>
              </div>
              {detection.hints.length > 0 && (
                <div style={{ marginTop: 8 }}>
                  {detection.hints.map((h, i) => <div key={i} className="hint">✓ {h}</div>)}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <h2>Target framework pair</h2>
      {pairs.length === 0 ? (
        <div className="card" style={{ color: 'var(--text-dim)' }}>No catalogs installed.</div>
      ) : (
        pairs.map((p) => (
          <div
            key={p.id}
            className="card"
            onClick={() => setSelectedPair(p.id)}
            style={{ cursor: 'pointer', borderColor: selectedPair === p.id ? 'var(--accent)' : 'var(--border)' }}
          >
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontWeight: 500, marginBottom: 4 }}>{p.name}</div>
                <div style={{ color: 'var(--text-dim)', fontSize: 12 }}>
                  {p.source.framework} {p.source.version} → {p.target.framework} {p.target.version}
                </div>
                {p.description && <div style={{ color: 'var(--text-dim)', fontSize: 12, marginTop: 6 }}>{p.description}</div>}
              </div>
              <span className={`badge ${p.status}`}>{p.status}</span>
            </div>
          </div>
        ))
      )}

      <h2>Output folder</h2>
      <div className="card">
        <div className="row">
          <input className="input" value={targetPath} placeholder="Where should the converted project be created?" readOnly />
          <button className="btn-ghost btn" onClick={pickTarget}>Browse…</button>
        </div>
      </div>

      <div style={{ marginTop: 24 }}>
        <button className="btn" disabled={!sourcePath || !targetPath || !selectedPair || busy} onClick={start}>
          {busy ? 'Starting…' : 'Start migration →'}
        </button>
      </div>
    </div>
  )
}
