import { useEffect, useState } from 'react'

export default function SettingsPage() {
  const [printers, setPrinters] = useState<Array<{ name: string; displayName: string; isDefault: boolean; status: number }>>([])
  const [apiUrl, setApiUrl] = useState(() => localStorage.getItem('tagprint.apiUrl') || 'http://localhost:3000')
  const [syncEnabled, setSyncEnabled] = useState(() => localStorage.getItem('tagprint.syncEnabled') === 'true')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    window.api.listPrinters().then(setPrinters).catch(() => setPrinters([]))
  }, [])

  function save() {
    localStorage.setItem('tagprint.apiUrl', apiUrl)
    localStorage.setItem('tagprint.syncEnabled', String(syncEnabled))
    setSaved(true)
    setTimeout(() => setSaved(false), 1500)
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-sub">Configure printers, storage, and sync. The app works fully offline by default.</p>
        </div>
        <div className="header-actions">
          <button className="btn primary" onClick={save}>{saved ? 'Saved' : 'Save settings'}</button>
        </div>
      </div>

      <div className="stack settings-section">
        <div className="panel">
          <div className="panel-header"><h2 className="panel-title">Data & sync</h2></div>
          <div className="panel-body">
            <div className="settings-row">
              <div>
                <h4>Local-first storage</h4>
                <p>Tags and templates are stored locally in a SQLite database on this device. The app works without an internet connection.</p>
              </div>
              <span className="badge default">Active</span>
            </div>
            <div className="settings-row">
              <div style={{ flex: 1 }}>
                <h4>Cloud sync (NestJS backend)</h4>
                <p>When enabled, tags sync to your backend when online. Configure the API URL below.</p>
                <div className="field" style={{ marginTop: 10, maxWidth: 420 }}>
                  <label>Backend API URL</label>
                  <input value={apiUrl} onChange={e => setApiUrl(e.target.value)} placeholder="http://localhost:3000" />
                </div>
                <label className="checkbox-row" style={{ marginTop: 10 }}>
                  <input type="checkbox" checked={syncEnabled} onChange={e => setSyncEnabled(e.target.checked)} />
                  Enable sync (requires backend running)
                </label>
              </div>
            </div>
            <div className="notice" style={{ marginTop: 8 }}>
              Sync is scaffolded in this version (local storage is fully working). The backend API is included in the <span className="mono">backend/</span> folder for the next step.
            </div>
          </div>
        </div>

        <div className="panel">
          <div className="panel-header"><h2 className="panel-title">Printers</h2></div>
          <div className="panel-body">
            <p className="muted" style={{ marginTop: 0 }}>Detected system printers. For label printers (Zebra, DYMO, Brother), make sure the correct label size is configured in the printer driver.</p>
            {printers.length === 0 ? (
              <div className="notice">No printers detected (or running outside Electron). Printers will appear when the desktop app is running.</div>
            ) : (
              <table>
                <thead><tr><th>Name</th><th>Status</th><th>Default</th></tr></thead>
                <tbody>
                  {printers.map(p => (
                    <tr key={p.name}>
                      <td>{p.displayName || p.name}</td>
                      <td className="muted">{p.status === 0 ? 'Ready' : `Status ${p.status}`}</td>
                      <td>{p.isDefault ? <span className="badge default">Default</span> : ''}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div className="panel">
          <div className="panel-header"><h2 className="panel-title">About</h2></div>
          <div className="panel-body">
            <div className="settings-row">
              <div>
                <h4>TagPrint</h4>
                <p>Desktop app for printing company device tags. Works offline. Built with Electron + React.</p>
              </div>
              <span className="mono muted">v0.1.0</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
