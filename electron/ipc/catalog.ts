import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { app } from 'electron'
import yaml from 'js-yaml'
import { is } from '@electron-toolkit/utils'

export interface PairManifest {
  id: string
  name: string
  source: { framework: string; version: string }
  target: { framework: string; version: string }
  status: 'stable' | 'beta' | 'experimental'
  description?: string
}

function catalogsDir(): string {
  if (is.dev) {
    return join(process.cwd(), 'catalogs')
  }
  return join(process.resourcesPath, 'catalogs')
}

export async function listPairs(): Promise<PairManifest[]> {
  const dir = catalogsDir()
  const out: PairManifest[] = []
  try {
    const entries = await readdir(dir, { withFileTypes: true })
    for (const e of entries) {
      if (!e.isDirectory()) continue
      const manifestPath = join(dir, e.name, 'pair.yaml')
      try {
        const raw = await readFile(manifestPath, 'utf-8')
        const parsed = yaml.load(raw) as PairManifest
        out.push(parsed)
      } catch {
        // skip pairs without valid manifest
      }
    }
  } catch {
    // catalogs dir missing
  }
  return out
}
