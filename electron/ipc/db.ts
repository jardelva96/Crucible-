import { app } from 'electron'
import { join } from 'node:path'
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'

interface DbShape {
  migrations: Record<string, MigrationRow>
  fileConversions: FileConversionRow[]
}

export interface MigrationRow {
  id: string
  source_path: string
  target_path: string
  pair: string
  status: string
  created_at: number
  updated_at: number
  report_json?: string | null
}

export interface FileConversionRow {
  id: number
  migration_id: string
  source_file: string
  target_file: string | null
  status: string
  confidence: number | null
  warnings_json: string | null
}

let dbPath = ''
let cache: DbShape = { migrations: {}, fileConversions: [] }

export async function initDatabase(): Promise<void> {
  const dir = join(app.getPath('userData'), 'data')
  mkdirSync(dir, { recursive: true })
  dbPath = join(dir, 'crucible.json')
  if (existsSync(dbPath)) {
    try {
      cache = JSON.parse(readFileSync(dbPath, 'utf-8'))
    } catch {
      cache = { migrations: {}, fileConversions: [] }
    }
  } else {
    persist()
  }
}

function persist(): void {
  writeFileSync(dbPath, JSON.stringify(cache, null, 2), 'utf-8')
}

export function insertMigration(row: MigrationRow): void {
  cache.migrations[row.id] = row
  persist()
}

export function getMigration(id: string): MigrationRow | null {
  return cache.migrations[id] ?? null
}

export function listAllMigrations(): MigrationRow[] {
  return Object.values(cache.migrations).sort((a, b) => b.created_at - a.created_at)
}

export function updateMigration(id: string, patch: Partial<MigrationRow>): void {
  const cur = cache.migrations[id]
  if (!cur) return
  cache.migrations[id] = { ...cur, ...patch, updated_at: Date.now() }
  persist()
}
