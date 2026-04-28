import { randomUUID } from 'node:crypto'
import { insertMigration, getMigration, listAllMigrations, type MigrationRow } from './db'

export interface StartMigrationOpts {
  sourcePath: string
  pair: string
  targetPath: string
}

export interface MigrationRecord {
  id: string
  sourcePath: string
  targetPath: string
  pair: string
  status: 'pending' | 'analyzing' | 'converting' | 'review' | 'done' | 'failed'
  createdAt: number
  updatedAt: number
}

function rowToRecord(row: MigrationRow): MigrationRecord {
  return {
    id: row.id,
    sourcePath: row.source_path,
    targetPath: row.target_path,
    pair: row.pair,
    status: row.status as MigrationRecord['status'],
    createdAt: row.created_at,
    updatedAt: row.updated_at
  }
}

export async function startMigration(opts: StartMigrationOpts): Promise<MigrationRecord> {
  const id = randomUUID()
  const now = Date.now()
  const row: MigrationRow = {
    id,
    source_path: opts.sourcePath,
    target_path: opts.targetPath,
    pair: opts.pair,
    status: 'pending',
    created_at: now,
    updated_at: now
  }
  insertMigration(row)
  return rowToRecord(row)
}

export async function getMigrationStatus(id: string): Promise<MigrationRecord | null> {
  const row = getMigration(id)
  return row ? rowToRecord(row) : null
}

export async function listMigrations(): Promise<MigrationRecord[]> {
  return listAllMigrations().map(rowToRecord)
}
