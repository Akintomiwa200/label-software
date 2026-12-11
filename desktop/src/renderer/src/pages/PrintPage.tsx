import { useEffect, useMemo, useState } from 'react'
import type { TagRecord, TemplateRecord } from '../../../preload/index.d'
import { TagPreview } from '../components/TagPreview'
import { buildQrDataUrl, renderTagHtml } from '../lib/tagRender'

export default function PrintPage() {
  const [tags, setTags] = useState<TagRecord[]>([])
  const [templates, setTemplates] = useState<TemplateRecord[]>([])
  const [printers, setPrinters] = useState<Array<{ name: string; displayName: string; isDefault: boolean }>>([])
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [templateId, setTemplateId] = useState('')
  const [printerName, setPrinterName] = useState('')
  const [copies, setCopies] = useState(1)
  const [status, setStatus] = useState<string>('')
  const [busy, setBusy] = useState(false)

  async function load() {
    const [t, tpl] = await Promise.all([window.api.listTags(), window.api.listTemplates()])
    setTags(t)
    setTemplates(tpl)
    if (!templateId) setTemplateId(tpl.find(x => x.id === 'default-medium')?.id || tpl[0]?.id || '')
    try {
      const p = await window.api.listPrinters()
      setPrinters(p)
      const def = p.find((x) => x.isDefault)
      if (def && !printerName) setPrinterName(def.name)
    } catch {
      // printers may not be available in some contexts
    }
  }

  useEffect(() => { load() }, [])

  const template = useMemo(() => templates.find(t => t.id === templateId) || templates[0], [templates, templateId])
  const selectedTags = useMemo(() => tags.filter(t => selectedIds.has(t.id)), [tags, selectedIds])

  function toggle(id: string) {
    setSelectedIds(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id); else next.add(id)
      return next
    })
  }
  function selectAll() { setSelectedIds(new Set(tags.map(t => t.id))) }
  function clearSel() { setSelectedIds(new Set()) }

  async function handlePrint() {
    if (!template) return
    const targets = selectedTags.length > 0 ? selectedTags : tags.slice(0, 1)
    if (targets.length === 0) { setStatus('No tags to print. Create a tag first.'); return }
    setBusy(true)
    setStatus('Preparing labels...')
    try {
      for (let i = 0; i < targets.length; i++) {
        const tag = targets[i]
        const qrValue = tag.qrValue || tag.assetId || tag.serialNumber || ' '
        const qr = template.showQr ? await buildQrDataUrl(qrValue, Math.max(160, Math.floor(template.heightMm * 5))) : null
        const html = renderTagHtml(tag, template, qr)
        const res = await window.api.printLabel({
          html,
          widthMm: template.widthMm,
          heightMm: template.heightMm,
          printerName: printerName || undefined,
          copies,
          silent: !!printerName
        })
        if (!res.success) {
          setStatus(`Print failed on "${tag.deviceName || tag.assetId || tag.id}": ${res.failureReason || 'unknown error'}`)
          setBusy(false)
          return
        }
        setStatus(`Printed ${i + 1} of ${targets.length}...`)
      }
      setStatus(`Done. Sent ${targets.length} label(s) to ${printerName || 'default printer'}.`)
    } catch (e: any) {
      setStatus(`Error: ${e?.message || String(e)}`)
    } finally {
      setBusy(false)
    }
  }

  async function handleSavePdf() {
    if (!template) return
    const targets = selectedTags.length > 0 ? selectedTags : tags.slice(0, 1)
    if (targets.length === 0) { setStatus('No tags to export.'); return }
    const tag = targets[0]
    const qrValue = tag.qrValue || tag.assetId || tag.serialNumber || ' '
    const qr = template.showQr ? await buildQrDataUrl(qrValue, Math.max(160, Math.floor(template.heightMm * 5))) : null
    const html = renderTagHtml(tag, template, qr)
    const res = await window.api.savePdf({
      html, widthMm: template.widthMm, heightMm: template.heightMm,
      defaultName: `tag-${tag.assetId || tag.serialNumber || 'label'}.pdf`
    })
    setStatus(res.canceled ? 'PDF export canceled.' : `Saved PDF: ${res.filePath}`)
  }

  const previewTag = selectedTags[0] || tags[0]

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Print labels</h1>
          <p className="page-sub">Select tags and a template, then print to a label printer or export as PDF.</p>
        </div>
        <div className="header-actions">
          <button className="btn" onClick={handleSavePdf} disabled={busy || !template}>Export PDF</button>
          <button className="btn primary" onClick={handlePrint} disabled={busy || !template}>{busy ? 'Printing...' : 'Print'}</button>
        </div>
      </div>

      <div className="split">
        <div className="stack">
          <div className="panel">
            <div className="panel-header">
              <h2 className="panel-title">Print settings</h2>
            </div>
            <div className="panel-body">
              <div className="form-grid">
                <div className="field">
                  <label>Printer</label>
                  <select value={printerName} onChange={(e) => setPrinterName(e.target.value)}>
                    <option value="">System default / Ask</option>
                    {printers.map(p => (
                      <option key={p.name} value={p.name}>{p.displayName || p.name}{p.isDefault ? ' (default)' : ''}</option>
                    ))}
                  </select>
                  <div className="field-hint">Leave as default to use the OS print dialog behavior.</div>
                </div>
                <div className="field">
                  <label>Template / size</label>
                  <select value={templateId} onChange={(e) => setTemplateId(e.target.value)}>
                    {templates.map(t => <option key={t.id} value={t.id}>{t.name} ({t.widthMm}×{t.heightMm}mm)</option>)}
                  </select>
                </div>
                <div className="field">
                  <label>Copies per label</label>
                  <input type="number" min={1} max={50} value={copies} onChange={(e) => setCopies(Math.max(1, Number(e.target.value) || 1))} />
                </div>
                <div className="field">
                  <label>Selection</label>
                  <div className="notice">{selectedIds.size === 0 ? 'No tags selected — the first tag will be printed.' : `${selectedIds.size} tag(s) selected.`}</div>
                </div>
              </div>
              {status && <div className="notice info" style={{ marginTop: 14 }}>{status}</div>}
            </div>
          </div>

          <div className="panel">
            <div className="panel-header">
              <h2 className="panel-title">Select tags to print</h2>
              <div className="row">
                <button className="btn sm" onClick={selectAll}>Select all</button>
                <button className="btn sm" onClick={clearSel}>Clear</button>
              </div>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th style={{ width: 40 }}></th>
                    <th>Device</th>
                    <th>Asset / Serial</th>
                    <th>Company</th>
                  </tr>
                </thead>
                <tbody>
                  {tags.length === 0 && <tr><td colSpan={4} className="table-empty">No tags available. Add tags first.</td></tr>}
                  {tags.map(t => (
                    <tr key={t.id} onClick={() => toggle(t.id)} style={{ cursor: 'pointer' }}>
                      <td><input type="checkbox" checked={selectedIds.has(t.id)} onChange={() => toggle(t.id)} onClick={(e) => e.stopPropagation()} /></td>
                      <td>
                        <div style={{ fontWeight: 500 }}>{t.deviceName || 'â€”'}</div>
                        <div className="muted small">{t.model || ''}</div>
                      </td>
                      <td className="mono">{t.assetId || t.serialNumber || 'â€”'}</td>
                      <td>{t.companyName || 'â€”'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="panel" style={{ position: 'sticky', top: 20 }}>
          <div className="panel-header">
            <h2 className="panel-title">Print preview</h2>
            {template && <span className="muted small">{template.widthMm}Ã—{template.heightMm}mm</span>}
          </div>
          <div className="panel-body">
            <div className="tag-preview-wrap">
              <div className="tag-preview-label">Preview</div>
              {template && previewTag ? (
                <TagPreview tag={previewTag} template={template} scale={template.widthMm <= 60 ? 2.2 : template.widthMm <= 80 ? 1.8 : 1.3} />
              ) : (
                <div className="muted">No tag to preview.</div>
              )}
            </div>
            <div className="notice" style={{ marginTop: 14 }}>
              <strong>Tip:</strong> For thermal label printers (Zebra/DYMO/Brother), select the matching paper size in the printer driver for best alignment. Use "Export PDF" to verify layout.
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
