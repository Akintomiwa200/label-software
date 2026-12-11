import { useEffect, useMemo, useState } from 'react'
import type { TagRecord, TemplateRecord } from '../../../preload/index.d'
import { defaultTag } from '../lib/tagRender'
import { TagPreview } from '../components/TagPreview'

const empty = () => ({ ...defaultTag() })

export default function TagsPage() {
  const [tags, setTags] = useState<TagRecord[]>([])
  const [templates, setTemplates] = useState<TemplateRecord[]>([])
  const [form, setForm] = useState<any>(empty())
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [customKey, setCustomKey] = useState('')
  const [customValue, setCustomValue] = useState('')
  const [saving, setSaving] = useState(false)

  async function load() {
    const [t, tpl] = await Promise.all([window.api.listTags(), window.api.listTemplates()])
    setTags(t)
    setTemplates(tpl)
    if (!form.templateId && tpl[0]) setForm((f: any) => ({ ...f, templateId: tpl.find(x => x.id === 'default-medium')?.id || tpl[0].id }))
  }

  useEffect(() => { load() }, [])

  const template = useMemo(
    () => templates.find((t) => t.id === form.templateId) || templates.find((t) => t.id === 'default-medium') || templates[0],
    [templates, form.templateId]
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return tags
    return tags.filter((t) =>
      [t.companyName, t.deviceName, t.model, t.serialNumber, t.assetId, t.qrValue]
        .some((v) => (v || '').toLowerCase().includes(q))
    )
  }, [tags, query])

  function editTag(t: TagRecord) {
    setSelectedId(t.id)
    setForm({
      id: t.id,
      companyName: t.companyName || '',
      companyLogo: t.companyLogo || null,
      deviceName: t.deviceName || '',
      model: t.model || '',
      serialNumber: t.serialNumber || '',
      assetId: t.assetId || '',
      customFields: { ...(t.customFields || {}) },
      qrValue: t.qrValue || '',
      templateId: t.templateId || 'default-medium'
    })
  }

  function reset() {
    setSelectedId(null)
    setForm({ ...empty(), templateId: template?.id || 'default-medium' })
  }

  async function save() {
    setSaving(true)
    try {
      await window.api.upsertTag({
        ...form,
        qrValue: form.qrValue || form.assetId || form.serialNumber || ''
      })
      await load()
      reset()
    } finally {
      setSaving(false)
    }
  }

  async function remove(id: string) {
    if (!confirm('Delete this tag?')) return
    await window.api.deleteTag(id)
    if (selectedId === id) reset()
    await load()
  }

  function setField(k: string, v: any) {
    setForm((f: any) => ({ ...f, [k]: v }))
  }

  function addCustomField() {
    const k = customKey.trim()
    if (!k) return
    setForm((f: any) => ({ ...f, customFields: { ...(f.customFields || {}), [k]: customValue } }))
    setCustomKey('')
    setCustomValue('')
  }

  function removeCustomField(k: string) {
    setForm((f: any) => {
      const next = { ...(f.customFields || {}) }
      delete next[k]
      return { ...f, customFields: next }
    })
  }

  async function onLogoPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => setField('companyLogo', String(reader.result))
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Device tags</h1>
          <p className="page-sub">Create and manage company device tags. Data is stored locally on this device.</p>
        </div>
        <div className="header-actions">
          <button className="btn" onClick={reset}>New tag</button>
        </div>
      </div>

      <div className="split">
        <div className="stack">
          <div className="panel">
            <div className="panel-header">
              <h2 className="panel-title">{selectedId ? 'Edit tag' : 'New tag'}</h2>
              {selectedId && <span className="badge">Editing</span>}
            </div>
            <div className="panel-body">
              <div className="form-grid">
                <div className="field">
                  <label>Company name</label>
                  <input value={form.companyName} onChange={(e) => setField('companyName', e.target.value)} placeholder="Acme Corp" />
                </div>
                <div className="field">
                  <label>Company logo</label>
                  <input type="file" accept="image/*" onChange={onLogoPick} />
                  {form.companyLogo && <button className="btn sm" style={{ alignSelf: 'flex-start' }} onClick={() => setField('companyLogo', null)}>Remove logo</button>}
                </div>
                <div className="field">
                  <label>Device name</label>
                  <input value={form.deviceName} onChange={(e) => setField('deviceName', e.target.value)} placeholder="Laptop" />
                </div>
                <div className="field">
                  <label>Model</label>
                  <input value={form.model} onChange={(e) => setField('model', e.target.value)} placeholder="Dell Latitude 5420" />
                </div>
                <div className="field">
                  <label>Serial number</label>
                  <input value={form.serialNumber} onChange={(e) => setField('serialNumber', e.target.value)} placeholder="SN-123456" />
                </div>
                <div className="field">
                  <label>Asset ID</label>
                  <input value={form.assetId} onChange={(e) => setField('assetId', e.target.value)} placeholder="AST-0042" />
                </div>
                <div className="field">
                  <label>QR code value</label>
                  <input value={form.qrValue} onChange={(e) => setField('qrValue', e.target.value)} placeholder="Defaults to Asset ID or Serial" />
                  <div className="field-hint">Encoded into the QR code. Leave blank to use Asset ID / Serial.</div>
                </div>
                <div className="field">
                  <label>Label template</label>
                  <select value={form.templateId} onChange={(e) => setField('templateId', e.target.value)}>
                    {templates.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                </div>

                <div className="field full">
                  <label>Custom fields</label>
                  <div className="row">
                    <input className="grow" placeholder="Field name (e.g. Department)" value={customKey} onChange={(e) => setCustomKey(e.target.value)} />
                    <input className="grow" placeholder="Value" value={customValue} onChange={(e) => setCustomValue(e.target.value)} />
                    <button className="btn" onClick={addCustomField} type="button">Add</button>
                  </div>
                  {Object.keys(form.customFields || {}).length > 0 && (
                    <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {Object.entries(form.customFields || {}).map(([k, v]) => (
                        <div key={k} className="row" style={{ fontSize: 13 }}>
                          <span className="mono" style={{ minWidth: 140 }}>{k}</span>
                          <span className="muted grow">{String(v)}</span>
                          <button className="btn sm danger" onClick={() => removeCustomField(k)}>Remove</button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="row" style={{ marginTop: 18, justifyContent: 'flex-end' }}>
                {selectedId && <button className="btn danger" onClick={() => remove(selectedId)}>Delete</button>}
                <button className="btn" onClick={reset}>Clear</button>
                <button className="btn primary" onClick={save} disabled={saving}>{saving ? 'Saving...' : (selectedId ? 'Save changes' : 'Save tag')}</button>
              </div>
            </div>
          </div>

          <div className="panel">
            <div className="panel-header">
              <h2 className="panel-title">Saved tags</h2>
              <input placeholder="Search tags..." value={query} onChange={(e) => setQuery(e.target.value)} style={{ padding: '8px 10px', border: '1px solid #d5d9e2', borderRadius: 7, fontSize: 13, width: 240 }} />
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Device</th>
                    <th>Asset / Serial</th>
                    <th>Company</th>
                    <th>Template</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 && (
                    <tr><td colSpan={5} className="table-empty">No tags yet. Create one using the form above.</td></tr>
                  )}
                  {filtered.map((t) => (
                    <tr key={t.id} onClick={() => editTag(t)} style={{ cursor: 'pointer' }}>
                      <td>
                        <div style={{ fontWeight: 500 }}>{t.deviceName || '—'}</div>
                        <div className="muted small" style={{ marginTop: 2 }}>{t.model || ''}</div>
                      </td>
                      <td>
                        <div className="mono">{t.assetId || '—'}</div>
                        <div className="muted small mono" style={{ marginTop: 2 }}>{t.serialNumber || ''}</div>
                      </td>
                      <td>{t.companyName || '—'}</td>
                      <td><span className="badge">{templates.find(x => x.id === t.templateId)?.name?.split(' ')[0] || '—'}</span></td>
                      <td style={{ textAlign: 'right' }}>
                        <button className="btn sm" onClick={(e) => { e.stopPropagation(); editTag(t) }}>Edit</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="panel" style={{ position: 'sticky', top: 20 }}>
          <div className="panel-header">
            <h2 className="panel-title">Live preview</h2>
            {template && <span className="muted small">{template.widthMm}×{template.heightMm}mm</span>}
          </div>
          <div className="panel-body">
            <div className="tag-preview-wrap">
              <div className="tag-preview-label">Label preview</div>
              {template ? (
                <TagPreview tag={form} template={template} scale={template.widthMm <= 60 ? 2.2 : template.widthMm <= 80 ? 1.8 : 1.3} />
              ) : (
                <div className="muted">No template selected.</div>
              )}
            </div>
            <div className="notice info" style={{ marginTop: 14 }}>
              This preview reflects how the tag will print. Actual output may vary slightly by printer and driver margins.
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
