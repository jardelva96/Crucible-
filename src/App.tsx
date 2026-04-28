import { Routes, Route, NavLink } from 'react-router-dom'
import { Home } from './pages/Home'
import { NewMigration } from './pages/NewMigration'
import { Review } from './pages/Review'

export function App() {
  return (
    <div className="app">
      <aside className="sidebar">
        <div className="logo">
          <span className="logo-mark">◬</span>
          <span className="logo-text">CRUCIBLE</span>
        </div>
        <nav className="nav">
          <NavLink to="/" end className={({ isActive }) => 'nav-item' + (isActive ? ' active' : '')}>
            Migrations
          </NavLink>
          <NavLink to="/new" className={({ isActive }) => 'nav-item' + (isActive ? ' active' : '')}>
            New migration
          </NavLink>
        </nav>
        <div className="sidebar-footer">v0.1.0 · the honest migrator</div>
      </aside>
      <main className="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/new" element={<NewMigration />} />
          <Route path="/migrations/:id" element={<Review />} />
        </Routes>
      </main>
    </div>
  )
}
