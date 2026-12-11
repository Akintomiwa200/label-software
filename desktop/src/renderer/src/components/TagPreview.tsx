import { useEffect, useState } from 'react'
import type { TagData } from '../lib/tagRender'
import type { TemplateRecord } from '../../../preload/index.d'
import { buildQrDataUrl, renderTagHtml } from '../lib/tagRender'

export function TagPreview({
  tag,
  template,
  scale = 1
}: {
  tag: TagData
  template: TemplateRecord
  scale?: number
}) {
  const [qr, setQr] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    const value = tag.qrValue || tag.assetId || tag.serialNumber || ''
    if (!template.showQr || !value) {
      setQr(null)
      return
    }
    // render at a reasonable pixel size for crispness
    const px = Math.max(120, Math.floor(template.heightMm * 4))
    buildQrDataUrl(value, px)
      .then((url) => { if (!cancelled) setQr(url) })
      .catch(() => { if (!cancelled) setQr(null) })
    return () => { cancelled = true }
  }, [tag.qrValue, tag.assetId, tag.serialNumber, template.showQr, template.heightMm])

  const html = renderTagHtml(tag, template, qr)

  return (
    <div
      className="tag-card"
      style={{
        width: `${template.widthMm}mm`,
        height: `${template.heightMm}mm`,
        transform: `scale(${scale})`,
        transformOrigin: 'top center'
      }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}
