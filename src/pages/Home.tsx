import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ipc } from '../lib/ipc'

interface Migration {
  id: string
  sourcePath: string
  targetPath: string
  pair: string
  status: string
  createdAt: number
}

export function Home() {
  const [migrations, setMigrations] = useState<Migration[]>([])

  useEffect(() => {
    ipc.listMigrations().then(setMigrations)
  }, [])

  return (
    <div>
      <h1>Migrations</h1>
      <p className="subtitle">All migration projects you've started.</p>

      {migrations.length === 0 ? (
        <div className="empty">
          <p>No migrations yet.</p>
          <Link to="/new" className="btn" style={{ display: 'inline-block', marginTop: 12, textDecoration: 'none' }}>
            Start a new migration
          </Link>
        </div>
      ) : (
        <div>
          {migrations.map((m) => (
            <Link key={m.id} to={`/migrations/${m.id}`} className="card" style={{ display: 'block', textDecoration: 'none', color: 'inherit' }}>
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontWeight: 500 }}>{m.sourcePath.split(/[\\/]/).pop()}</div>
                  <div style={{ color: 'var(--text-dim)', fontSize: 12, marginTop: 4 }}>{m.pair}</div>
                </div>
                <span className={`badge ${m.status === 'done' ? 'stable' : 'beta'}`}>{m.status}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
