import Database from 'better-sqlite3'
import { app } from 'electron'
import { join } from 'path'
import { randomUUID } from 'crypto'
import { existsSync, mkdirSync } from 'fs'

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
  fields: string[] // custom field keys to show
  layout: 'standard' | 'compact' | 'wide'
  createdAt: string
  updatedAt: string
}

let db: Database.Database

export function initDb(): void {
  const dir = app.getPath('userData')
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true })
  const dbPath = join(dir, 'tagprint.db')
  db = new Database(dbPath)
  db.pragma('journal_mode = WAL')
  db.exec(`
    CREATE TABLE IF NOT EXISTS tags (
      id TEXT PRIMARY KEY,
      companyName TEXT NOT NULL DEFAULT '',
      companyLogo TEXT,
      deviceName TEXT NOT NULL DEFAULT '',
      model TEXT NOT NULL DEFAULT '',
      serialNumber TEXT NOT NULL DEFAULT '',
      assetId TEXT NOT NULL DEFAULT '',
      customFields TEXT NOT NULL DEFAULT '{}',
      qrValue TEXT NOT NULL DEFAULT '',
      templateId TEXT NOT NULL DEFAULT 'default-medium',
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL,
      syncedAt TEXT,
      dirty INTEGER NOT NULL DEFAULT 1
    );
    CREATE TABLE IF NOT EXISTS templates (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      widthMm REAL NOT NULL,
      heightMm REAL NOT NULL,
      fontSize REAL NOT NULL,
      showLogo INTEGER NOT NULL DEFAULT 1,
      showQr INTEGER NOT NULL DEFAULT 1,
      showCompanyName INTEGER NOT NULL DEFAULT 1,
      showDeviceName INTEGER NOT NULL DEFAULT 1,
      showModel INTEGER NOT NULL DEFAULT 1,
      showSerial INTEGER NOT NULL DEFAULT 1,
      showAssetId INTEGER NOT NULL DEFAULT 1,
      fields TEXT NOT NULL DEFAULT '[]',
      layout TEXT NOT NULL DEFAULT 'standard',
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_tags_updatedAt ON tags(updatedAt);
    CREATE INDEX IF NOT EXISTS idx_tags_dirty ON tags(dirty);
  `)
  seedTemplates()
  // Add the narrow label to existing installations without changing saved templates.
  const now = new Date().toISOString()
  db.prepare(`INSERT OR IGNORE INTO templates
    (id,name,widthMm,heightMm,fontSize,showLogo,showQr,showCompanyName,showDeviceName,showModel,showSerial,showAssetId,fields,layout,createdAt,updatedAt)
    VALUES ('default-40x12','40 x 12 mm',40,12,6,0,0,1,1,0,0,1,'[]','compact',?,?)`).run(now, now)
}

function seedTemplates(): void {
  const count = (db.prepare('SELECT COUNT(*) as c FROM templates').get() as { c: number }).c
  if (count > 0) return
  const now = new Date().toISOString()
  const defaults: TemplateRecord[] = [
    {
      id: 'default-small', name: 'Small (50x25mm)', widthMm: 50, heightMm: 25, fontSize: 7,
      showLogo: false, showQr: true, showCompanyName: true, showDeviceName: true, showModel: false,
      showSerial: true, showAssetId: true, fields: [], layout: 'compact', createdAt: now, updatedAt: now
    },
    {
      id: 'default-medium', name: 'Medium (70x35mm)', widthMm: 70, heightMm: 35, fontSize: 9,
      showLogo: true, showQr: true, showCompanyName: true, showDeviceName: true, showModel: true,
      showSerial: true, showAssetId: true, fields: [], layout: 'standard', createdAt: now, updatedAt: now
    },
    {
      id: 'default-large', name: 'Large (100x50mm)', widthMm: 100, heightMm: 50, fontSize: 11,
      showLogo: true, showQr: true, showCompanyName: true, showDeviceName: true, showModel: true,
      showSerial: true, showAssetId: true, fields: [], layout: 'standard', createdAt: now, updatedAt: now
    }
  ]
  const stmt = db.prepare(`INSERT INTO templates
    (id,name,widthMm,heightMm,fontSize,showLogo,showQr,showCompanyName,showDeviceName,showModel,showSerial,showAssetId,fields,layout,createdAt,updatedAt)
    VALUES (@id,@name,@widthMm,@heightMm,@fontSize,@showLogo,@showQr,@showCompanyName,@showDeviceName,@showModel,@showSerial,@showAssetId,@fields,@layout,@createdAt,@updatedAt)`)
  const insertMany = db.transaction((items: TemplateRecord[]) => {
    for (const t of items) {
      stmt.run({
        ...t,
        showLogo: t.showLogo ? 1 : 0,
        showQr: t.showQr ? 1 : 0,
        showCompanyName: t.showCompanyName ? 1 : 0,
        showDeviceName: t.showDeviceName ? 1 : 0,
        showModel: t.showModel ? 1 : 0,
        showSerial: t.showSerial ? 1 : 0,
        showAssetId: t.showAssetId ? 1 : 0,
        fields: JSON.stringify(t.fields)
      })
    }
  })
  insertMany(defaults)
}

function rowToTag(row: any): TagRecord {
  return {
    ...row,
    customFields: JSON.parse(row.customFields || '{}'),
    dirty: row.dirty ? 1 : 0
  }
}

function rowToTemplate(row: any): TemplateRecord {
  return {
    ...row,
    showLogo: !!row.showLogo,
    showQr: !!row.showQr,
    showCompanyName: !!row.showCompanyName,
    showDeviceName: !!row.showDeviceName,
    showModel: !!row.showModel,
    showSerial: !!row.showSerial,
    showAssetId: !!row.showAssetId,
    fields: JSON.parse(row.fields || '[]')
  }
}

export function listTags(): TagRecord[] {
  const rows = db.prepare('SELECT * FROM tags ORDER BY updatedAt DESC').all()
  return rows.map(rowToTag)
}

export function getTag(id: string): TagRecord | null {
  const row = db.prepare('SELECT * FROM tags WHERE id = ?').get(id)
  return row ? rowToTag(row) : null
}

export function upsertTag(input: Partial<TagRecord> & { id?: string }): TagRecord {
  const now = new Date().toISOString()
  const existing = input.id ? getTag(input.id) : null
  const record: TagRecord = {
    id: input.id || randomUUID(),
    companyName: input.companyName ?? existing?.companyName ?? '',
    companyLogo: input.companyLogo ?? existing?.companyLogo ?? null,
    deviceName: input.deviceName ?? existing?.deviceName ?? '',
    model: input.model ?? existing?.model ?? '',
    serialNumber: input.serialNumber ?? existing?.serialNumber ?? '',
    assetId: input.assetId ?? existing?.assetId ?? '',
    customFields: input.customFields ?? existing?.customFields ?? {},
    qrValue: input.qrValue ?? existing?.qrValue ?? '',
    templateId: input.templateId ?? existing?.templateId ?? 'default-40x12',
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
    syncedAt: existing?.syncedAt ?? null,
    dirty: 1
  }
  db.prepare(`INSERT INTO tags
    (id,companyName,companyLogo,deviceName,model,serialNumber,assetId,customFields,qrValue,templateId,createdAt,updatedAt,syncedAt,dirty)
    VALUES (@id,@companyName,@companyLogo,@deviceName,@model,@serialNumber,@assetId,@customFields,@qrValue,@templateId,@createdAt,@updatedAt,@syncedAt,@dirty)
    ON CONFLICT(id) DO UPDATE SET
      companyName=@companyName, companyLogo=@companyLogo, deviceName=@deviceName, model=@model,
      serialNumber=@serialNumber, assetId=@assetId, customFields=@customFields, qrValue=@qrValue,
      templateId=@templateId, updatedAt=@updatedAt, syncedAt=@syncedAt, dirty=@dirty
  `).run({ ...record, customFields: JSON.stringify(record.customFields) })
  return record
}

export function deleteTag(id: string): { ok: boolean } {
  db.prepare('DELETE FROM tags WHERE id = ?').run(id)
  return { ok: true }
}

export function listTemplates(): TemplateRecord[] {
  const rows = db.prepare('SELECT * FROM templates ORDER BY widthMm ASC').all()
  return rows.map(rowToTemplate)
}

export function upsertTemplate(input: Partial<TemplateRecord> & { id?: string; name: string }): TemplateRecord {
  const now = new Date().toISOString()
  const existing = input.id ? (db.prepare('SELECT * FROM templates WHERE id=?').get(input.id) as any) : null
  const prev = existing ? rowToTemplate(existing) : null
  const record: TemplateRecord = {
    id: input.id || randomUUID(),
    name: input.name,
    widthMm: input.widthMm ?? prev?.widthMm ?? 70,
    heightMm: input.heightMm ?? prev?.heightMm ?? 35,
    fontSize: input.fontSize ?? prev?.fontSize ?? 9,
    showLogo: input.showLogo ?? prev?.showLogo ?? true,
    showQr: input.showQr ?? prev?.showQr ?? true,
    showCompanyName: input.showCompanyName ?? prev?.showCompanyName ?? true,
    showDeviceName: input.showDeviceName ?? prev?.showDeviceName ?? true,
    showModel: input.showModel ?? prev?.showModel ?? true,
    showSerial: input.showSerial ?? prev?.showSerial ?? true,
    showAssetId: input.showAssetId ?? prev?.showAssetId ?? true,
    fields: input.fields ?? prev?.fields ?? [],
    layout: input.layout ?? prev?.layout ?? 'standard',
    createdAt: prev?.createdAt ?? now,
    updatedAt: now
  }
  db.prepare(`INSERT INTO templates
    (id,name,widthMm,heightMm,fontSize,showLogo,showQr,showCompanyName,showDeviceName,showModel,showSerial,showAssetId,fields,layout,createdAt,updatedAt)
    VALUES (@id,@name,@widthMm,@heightMm,@fontSize,@showLogo,@showQr,@showCompanyName,@showDeviceName,@showModel,@showSerial,@showAssetId,@fields,@layout,@createdAt,@updatedAt)
    ON CONFLICT(id) DO UPDATE SET
      name=@name,widthMm=@widthMm,heightMm=@heightMm,fontSize=@fontSize,showLogo=@showLogo,showQr=@showQr,
      showCompanyName=@showCompanyName,showDeviceName=@showDeviceName,showModel=@showModel,showSerial=@showSerial,
      showAssetId=@showAssetId,fields=@fields,layout=@layout,updatedAt=@updatedAt
  `).run({
    ...record,
    showLogo: record.showLogo ? 1 : 0,
    showQr: record.showQr ? 1 : 0,
    showCompanyName: record.showCompanyName ? 1 : 0,
    showDeviceName: record.showDeviceName ? 1 : 0,
    showModel: record.showModel ? 1 : 0,
    showSerial: record.showSerial ? 1 : 0,
    showAssetId: record.showAssetId ? 1 : 0,
    fields: JSON.stringify(record.fields)
  })
  return record
}
