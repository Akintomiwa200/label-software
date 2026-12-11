import { useEffect, useState } from 'react'
import type { TemplateRecord } from '../../../preload/index.d'
import { TagPreview } from '../components/TagPreview'

const sampleTag = {
  companyName: 'Acme Corp',
  deviceName: 'Laptop',
  model: 'Dell Latitude 5420',
  serialNumber: 'SN-8X92K1',
  assetId: 'AST-0042',
  customFields: { Department: 'IT' },
  qrValue: 'AST-0042',
  companyLogo: null
}

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<TemplateRecord[]>([])
  const [editing, setEditing] = useState<TemplateRecord | null>(null)

  async function load() {
    setTemplates(await window.api.listTemplates())
  }
  useEffect(() => { load() }, [])

  function startNew() {
    setEditing({
      id: '',
      name: 'Custom template',
      widthMm: 70,
      heightMm: 35,
      fontSize: 9,
      showLogo: true,
      showQr: true,
      showCompanyName: true,
      showDeviceName: true,
      showModel: true,
      showSerial: true,
      showAssetId: true,
      fields: ['Department'],
      layout: 'standard'
    })
  }

  async function save() {
    if (!editing) return
    const payload = { ...editing }
    if (!payload.id) delete (payload as any).id
    await window.api.upsertTemplate(payload as any)
    setEditing(null)
    load()
  }

  function set(k: keyof TemplateRecord, v: any) {
    setEditing(prev => prev ? { ...prev, [k]: v } : prev)
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Templates</h1>
          <p className="page-sub">Manage label sizes and layouts. Templates control what appears on the printed tag.</p>
        </div>
        <div className="header-actions">
          <button className="btn primary" onClick={startNew}>New template</button>
        </div>
      </div>

      {editing && (
        <div className="panel" style={{ marginBottom: 20 }}>
          <div className="panel-header">
            <h2 className="panel-title">{editing.id ? 'Edit template' : 'New template'}</h2>
          </div>
          <div className="panel-body">
            <div className="split">
              <div>
                <div className="form-grid">
                  <div className="field">
                    <label>Name</label>
                    <input value={editing.name} onChange={e => set('name', e.target.value)} />
                  </div>
                  <div className="field">
                    <label>Layout</label>
                    <select value={editing.layout} onChange={e => set('layout', e.target.value as any)}>
                      <option value="standard">Standard</option>
                      <option value="compact">Compact</option>
                      <option value="wide">Wide</option>
                    </select>
                  </div>
                  <div className="field">
                    <label>Width (mm)</label>
                    <input type="number" min={20} max={200} value={editing.widthMm} onChange={e => set('widthMm', Number(e.target.value))} />
                  </div>
                  <div className="field">
                    <label>Height (mm)</label>
                    <input type="number" min={10} max={150} value={editing.heightMm} onChange={e => set('heightMm', Number(e.target.value))} />
                  </div>
                  <div className="field">
                    <label>Base font size (pt)</label>
                    <input type="number" min={5} max={20} value={editing.fontSize} onChange={e => set('fontSize', Number(e.target.value))} />
                  </div>
                  <div className="field">
                    <label>Custom fields to show (comma-separated)</label>
                    <input value={editing.fields.join(', ')} onChange={e => set('fields', e.target.value.split(',').map(s => s.trim()).filter(Boolean))} placeholder="Department, Location" />
                  </div>
                </div>
                <div className="divider" style={{ margin: '16px 0' }} />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px 16px' }}>
                  {([
                    ['showCompanyName', 'Company name'],
                    ['showLogo', 'Logo'],
                    ['showDeviceName', 'Device name'],
                    ['showModel', 'Model'],
                    ['showSerial', 'Serial number'],
                    ['showAssetId', 'Asset ID'],
                    ['showQr', 'QR code'],
                  ] as const).map(([key, label]) => (
                    <label key={key} className="checkbox-row">
                      <input type="checkbox" checked={(editing as any)[key]} onChange={e => set(key as any, e.target.checked)} />
                      {label}
                    </label>
                  ))}
                </div>
                <div className="row" style={{ marginTop: 18, justifyContent: 'flex-end' }}>
                  <button className="btn" onClick={() => setEditing(null)}>Cancel</button>
                  <button className="btn primary" onClick={save}>Save template</button>
                </div>
              </div>
              <div>
                <div className="tag-preview-wrap">
                  <div className="tag-preview-label">Preview</div>
                  <TagPreview tag={sampleTag} template={editing} scale={editing.widthMm <= 60 ? 2.2 : editing.widthMm <= 80 ? 1.8 : 1.3} />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="template-grid">
        {templates.map(t => (
          <div key={t.id} className="panel template-card">
            <div className="template-preview">
              <TagPreview tag={sampleTag} template={t} scale={t.widthMm <= 60 ? 1.6 : t.widthMm <= 80 ? 1.2 : 0.9} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'flex-start' }}>
              <div>
                <h3>{t.name} {t.id.startsWith('default-') && <span className="badge default">Default</span>}</h3>
                <div className="template-meta">{t.widthMm} × {t.heightMm} mm · {t.layout} · {t.fontSize}pt</div>
              </div>
              <button className="btn sm" onClick={() => setEditing({ ...t })}>Edit</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
