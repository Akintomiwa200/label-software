import { app, shell, BrowserWindow, ipcMain, dialog } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import { initDb, listTags, getTag, upsertTag, deleteTag, listTemplates, upsertTemplate } from './db'

function createWindow(): BrowserWindow {
  const mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 960,
    minHeight: 640,
    show: false,
    autoHideMenuBar: true,
    title: 'TagPrint - Company Device Tags',
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }

  return mainWindow
}

app.whenReady().then(() => {
  electronApp.setAppUserModelId('com.tagprint.app')
  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  initDb()

  ipcMain.handle('tags:list', () => listTags())
  ipcMain.handle('tags:get', (_e, id: string) => getTag(id))
  ipcMain.handle('tags:upsert', (_e, tag) => upsertTag(tag))
  ipcMain.handle('tags:delete', (_e, id: string) => deleteTag(id))
  ipcMain.handle('templates:list', () => listTemplates())
  ipcMain.handle('templates:upsert', (_e, tpl) => upsertTemplate(tpl))

  ipcMain.handle('printers:list', async (event) => {
    const win = BrowserWindow.fromWebContents(event.sender)
    return win?.webContents.getPrintersAsync() ?? []
  })

  ipcMain.handle('print:label', async (event, options: {
    html: string
    widthMm: number
    heightMm: number
    printerName?: string
    copies?: number
    silent?: boolean
  }) => {
    const parent = BrowserWindow.fromWebContents(event.sender)!
    const printWin = new BrowserWindow({
      show: false,
      width: 800,
      height: 600,
      parent,
      webPreferences: { sandbox: true }
    })

    const fullHtml = `<!doctype html><html><head><meta charset="utf-8"/>
      <style>
        @page { size: ${options.widthMm}mm ${options.heightMm}mm; margin: 0; }
        html, body { margin: 0; padding: 0; width: ${options.widthMm}mm; height: ${options.heightMm}mm; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        * { box-sizing: border-box; }
      </style>
      </head><body>${options.html}</body></html>`

    await printWin.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(fullHtml))

    return new Promise((resolve) => {
      const printOptions: Electron.WebContentsPrintOptions = {
        silent: options.silent ?? false,
        printBackground: true,
        deviceName: options.printerName || undefined,
        copies: options.copies ?? 1,
        margins: { marginType: 'none' },
        pageSize: {
          width: options.widthMm * 1000, // microns
          height: options.heightMm * 1000
        }
      }

      printWin.webContents.print(printOptions, (success, failureReason) => {
        if (!printWin.isDestroyed()) printWin.close()
        resolve({ success, failureReason })
      })
    })
  })

  ipcMain.handle('dialog:savePdf', async (event, options: { html: string; widthMm: number; heightMm: number; defaultName: string }) => {
    const parent = BrowserWindow.fromWebContents(event.sender)!
    const { canceled, filePath } = await dialog.showSaveDialog(parent, {
      defaultPath: options.defaultName,
      filters: [{ name: 'PDF', extensions: ['pdf'] }]
    })
    if (canceled || !filePath) return { canceled: true }

    const printWin = new BrowserWindow({ show: false, parent, webPreferences: { sandbox: true } })
    const fullHtml = `<!doctype html><html><head><meta charset="utf-8"/>
      <style>
        @page { size: ${options.widthMm}mm ${options.heightMm}mm; margin: 0; }
        html, body { margin: 0; padding: 0; width: ${options.widthMm}mm; height: ${options.heightMm}mm; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        * { box-sizing: border-box; }
      </style></head><body>${options.html}</body></html>`
    await printWin.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(fullHtml))
    const data = await printWin.webContents.printToPDF({
      printBackground: true,
      pageSize: { width: options.widthMm / 25.4, height: options.heightMm / 25.4 } // inches
    })
    const fs = await import('fs')
    fs.writeFileSync(filePath, data)
    if (!printWin.isDestroyed()) printWin.close()
    return { canceled: false, filePath }
  })

  createWindow()

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
