import { NavLink, Route, Routes } from 'react-router-dom'
import TagsPage from './pages/TagsPage'
import PrintPage from './pages/PrintPage'
import TemplatesPage from './pages/TemplatesPage'
import SettingsPage from './pages/SettingsPage'

export default function App() {
  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">TP</div>
          <div>
            <div className="brand-name">TagPrint</div>
            <div className="brand-sub">Device tag labels</div>
          </div>
        </div>
        <nav className="nav">
          <NavLink to="/" end className={({ isActive }) => 'nav-item' + (isActive ? ' active' : '')}>
            <span className="nav-icon">▣</span> Tags
          </NavLink>
          <NavLink to="/print" className={({ isActive }) => 'nav-item' + (isActive ? ' active' : '')}>
            <span className="nav-icon">⎙</span> Print
          </NavLink>
          <NavLink to="/templates" className={({ isActive }) => 'nav-item' + (isActive ? ' active' : '')}>
            <span className="nav-icon">◫</span> Templates
          </NavLink>
          <NavLink to="/settings" className={({ isActive }) => 'nav-item' + (isActive ? ' active' : '')}>
            <span className="nav-icon">⚙</span> Settings
          </NavLink>
        </nav>
        <div className="sidebar-foot">
          <div className="status-pill"><span className="dot online" /> Local mode</div>
          <div className="muted small">Sync: not configured</div>
        </div>
      </aside>
      <main className="main">
        <Routes>
          <Route path="/" element={<TagsPage />} />
          <Route path="/print" element={<PrintPage />} />
          <Route path="/templates" element={<TemplatesPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </main>
    </div>
  )
}
