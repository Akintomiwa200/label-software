import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

export type TagInput = {
  id?: string
  companyName: string
  companyLogo?: string | null
  deviceName: string
  model: string
  serialNumber: string
  assetId: string
  customFields: Record<string, string>
  qrValue: string
  templateId: string
}

const api = {
  listTags: () => ipcRenderer.invoke('tags:list'),
  getTag: (id: string) => ipcRenderer.invoke('tags:get', id),
  upsertTag: (tag: TagInput) => ipcRenderer.invoke('tags:upsert', tag),
  deleteTag: (id: string) => ipcRenderer.invoke('tags:delete', id),
  listTemplates: () => ipcRenderer.invoke('templates:list'),
  upsertTemplate: (tpl: any) => ipcRenderer.invoke('templates:upsert', tpl),
  listPrinters: () => ipcRenderer.invoke('printers:list'),
  printLabel: (options: {
    html: string
    widthMm: number
    heightMm: number
    printerName?: string
    copies?: number
    silent?: boolean
  }) => ipcRenderer.invoke('print:label', options),
  savePdf: (options: { html: string; widthMm: number; heightMm: number; defaultName: string }) =>
    ipcRenderer.invoke('dialog:savePdf', options)
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (define in dts)
  window.electron = electronAPI
  // @ts-ignore
  window.api = api
}
