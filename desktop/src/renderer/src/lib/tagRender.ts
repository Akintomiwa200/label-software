import type { TagRecord, TemplateRecord } from '../../../preload/index.d'

export type TagData = {
  companyName: string
  companyLogo?: string | null
  deviceName: string
  model: string
  serialNumber: string
  assetId: string
  customFields: Record<string, string>
  qrValue: string
}

export function escapeHtml(s: string): string {
  return (s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

export function buildQrDataUrl(text: string, size: number): Promise<string> {
  // Use the qrcode library from node side? In renderer we can use a simple API or the lib.
  // We'll use the 'qrcode' package which works in browser too.
  return import('qrcode').then((QRCode) =>
    QRCode.toDataURL(text || ' ', {
      margin: 0,
      width: size,
      errorCorrectionLevel: 'M',
      color: { dark: '#111111', light: '#ffffff' }
    })
  )
}

export function renderTagHtml(tag: TagData, tpl: TemplateRecord, qrDataUrl?: string | null): string {
  const fs = tpl.fontSize
  const small = fs * 0.82
  const tiny = fs * 0.75
  const isCompact = tpl.layout === 'compact' || tpl.heightMm <= 28
  const pad = tpl.heightMm <= 15 ? 1 : isCompact ? 2 : 3
  const qrSizeMm = Math.max(1, Math.min(tpl.heightMm - pad * 2, tpl.widthMm * 0.32))

  const logoHtml = tpl.showLogo && tag.companyLogo
    ? `<img src="${escapeHtml(tag.companyLogo)}" style="height:${fs * 1.8}pt;max-width:18mm;object-fit:contain;display:block;margin-bottom:1mm;" />`
    : ''

  const company = tpl.showCompanyName && tag.companyName
    ? `<div style="font-weight:700;font-size:${fs}pt;text-transform:uppercase;letter-spacing:0.3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;border-bottom:0.3mm solid #333;padding-bottom:0.8mm;margin-bottom:1mm;">${logoHtml}${escapeHtml(tag.companyName)}</div>`
    : (logoHtml ? `<div style="margin-bottom:1mm;">${logoHtml}</div>` : '')

  const device = tpl.showDeviceName && tag.deviceName
    ? `<div style="font-weight:700;font-size:${fs}pt;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(tag.deviceName)}</div>`
    : ''
  const model = tpl.showModel && tag.model
    ? `<div style="font-size:${small}pt;color:#333;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(tag.model)}</div>`
    : ''
  const serial = tpl.showSerial && tag.serialNumber
    ? `<div style="font-size:${small}pt;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.35;"><span style="color:#555;">S/N:</span> ${escapeHtml(tag.serialNumber)}</div>`
    : ''
  const asset = tpl.showAssetId && tag.assetId
    ? `<div style="font-size:${small}pt;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.35;"><span style="color:#555;">Asset:</span> ${escapeHtml(tag.assetId)}</div>`
    : ''

  const custom = (tpl.fields || [])
    .map((k) => {
      const v = (tag.customFields || {})[k]
      if (!v) return ''
      return `<div style="font-size:${tiny}pt;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.35;"><span style="color:#555;">${escapeHtml(k)}:</span> ${escapeHtml(v)}</div>`
    })
    .join('')

  const qr = tpl.showQr && qrDataUrl
    ? `<div style="flex:0 0 auto;display:flex;align-items:center;justify-content:center;width:${qrSizeMm}mm;">
         <img src="${qrDataUrl}" style="width:${qrSizeMm}mm;height:${qrSizeMm}mm;display:block;image-rendering:pixelated;" />
       </div>`
    : ''

  return `<div style="width:${tpl.widthMm}mm;height:${tpl.heightMm}mm;box-sizing:border-box;padding:${pad}mm;font-family:Arial,Helvetica,sans-serif;color:#111;background:#fff;overflow:hidden;display:flex;gap:${isCompact ? 1.5 : 2.5}mm;">
    <div style="flex:1;min-width:0;display:flex;flex-direction:column;justify-content:center;">
      ${company}${device}${model}${serial}${asset}${custom}
    </div>
    ${qr}
  </div>`
}

export function defaultTag(): TagData & { templateId: string } {
  return {
    companyName: '',
    companyLogo: null,
    deviceName: '',
    model: '',
    serialNumber: '',
    assetId: '',
    customFields: {},
    qrValue: '',
    templateId: 'default-40x12'
  }
}
