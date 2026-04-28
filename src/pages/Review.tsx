import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { ipc } from '../lib/ipc'

interface MigrationRecord {
  id: string
  sourcePath: string
  targetPath: string
  pair: string
  status: string
  createdAt: number
  updatedAt: number
}

export function Review() {
  const { id } = useParams<{ id: string }>()
  const [m, setM] = useState<MigrationRecord | null>(null)

  useEffect(() => {
    if (!id) return
    ipc.getMigrationStatus(id).then((r) => setM(r as MigrationRecord | null))
  }, [id])

  if (!m) return <div className="empty">Loading…</div>

  return (
    <div>
      <h1>Migration · {m.id.slice(0, 8)}</h1>
      <p className="subtitle">{m.pair}</p>

      <div className="card">
        <div className="label" style={{ color: 'var(--text-dim)', fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5 }}>Source</div>
        <div style={{ marginBottom: 12 }}>{m.sourcePath}</div>
        <div className="label" style={{ color: 'var(--text-dim)', fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5 }}>Target</div>
        <div>{m.targetPath}</div>
      </div>

      <h2>Status</h2>
      <div className="card">
        <span className={`badge ${m.status === 'done' ? 'stable' : 'beta'}`}>{m.status}</span>
        <p style={{ color: 'var(--text-dim)', marginTop: 12, marginBottom: 0 }}>
          Diff viewer + conversion pipeline coming next. The orchestrator scaffold is in <code>core/orchestrator.ts</code>.
        </p>
      </div>
    </div>
  )
}
