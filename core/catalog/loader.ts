import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import yaml from 'js-yaml'

export interface Catalog {
  pair: string
  annotations: Record<string, string>
  types: Record<string, string>
  idioms: Record<string, string>
  warnings: CatalogWarning[]
}

export interface CatalogWarning {
  source: string
  reason: string
  suggestion?: string
  install?: string[]
}

export async function loadCatalog(catalogDir: string): Promise<Catalog> {
  const annotations = await loadYaml<Record<string, string>>(join(catalogDir, 'annotations.yaml'))
  const types = await loadYaml<Record<string, string>>(join(catalogDir, 'types.yaml'))
  const idioms = await loadYaml<Record<string, string>>(join(catalogDir, 'idioms.yaml'))
  const warnings = await loadYaml<CatalogWarning[]>(join(catalogDir, 'warnings.yaml'))
  const manifest = await loadYaml<{ id: string }>(join(catalogDir, 'pair.yaml'))

  return {
    pair: manifest.id,
    annotations: annotations ?? {},
    types: types ?? {},
    idioms: idioms ?? {},
    warnings: warnings ?? []
  }
}

async function loadYaml<T>(path: string): Promise<T> {
  try {
    const raw = await readFile(path, 'utf-8')
    return yaml.load(raw) as T
  } catch {
    return undefined as unknown as T
  }
}
