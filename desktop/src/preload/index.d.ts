export type ElectronAPI = {
  process: { platform: string; versions: Record<string, string> }
}

export type TagRecord = {
  id: string
  companyName: string
  companyLogo?: string | null
  deviceName: string
  model: string
  serialNumber: string
  assetId: string
  customFields: Record<string, string>
  qrValue: string
  templateId: string
  createdAt: string
  updatedAt: string
  syncedAt?: string | null
  dirty: number
}

export type TemplateRecord = {
  id: string
  name: string
  widthMm: number
  heightMm: number
  fontSize: number
  showLogo: boolean
  showQr: boolean
  showCompanyName: boolean
  showDeviceName: boolean
  showModel: boolean
  showSerial: boolean
  showAssetId: boolean
  fields: string[]
  layout: 'standard' | 'compact' | 'wide'
}

export type TagInput = Omit<TagRecord, 'id' | 'createdAt' | 'updatedAt' | 'syncedAt' | 'dirty'> & { id?: string }

export interface API {
  listTags: () => Promise<TagRecord[]>
  getTag: (id: string) => Promise<TagRecord | null>
  upsertTag: (tag: TagInput) => Promise<TagRecord>
  deleteTag: (id: string) => Promise<{ ok: boolean }>
  listTemplates: () => Promise<TemplateRecord[]>
  upsertTemplate: (tpl: Partial<TemplateRecord> & { name: string }) => Promise<TemplateRecord>
  listPrinters: () => Promise<Array<{ name: string; displayName: string; isDefault: boolean; status: number }>>
  printLabel: (options: { html: string; widthMm: number; heightMm: number; printerName?: string; copies?: number; silent?: boolean }) => Promise<{ success: boolean; failureReason: string }>
  savePdf: (options: { html: string; widthMm: number; heightMm: number; defaultName: string }) => Promise<{ canceled: boolean; filePath?: string }>
}

declare global {
  interface Window {
    electron: ElectronAPI
    api: API
  }
}
