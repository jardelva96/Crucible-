import { contextBridge, ipcRenderer } from 'electron'

const api = {
  detectProject: (path: string) => ipcRenderer.invoke('project:detect', path),
  listPairs: () => ipcRenderer.invoke('catalog:list-pairs'),
  startMigration: (opts: { sourcePath: string; pair: string; targetPath: string }) =>
    ipcRenderer.invoke('migration:start', opts),
  getMigrationStatus: (id: string) => ipcRenderer.invoke('migration:status', id),
  listMigrations: () => ipcRenderer.invoke('migration:list'),
  pickFolder: () => ipcRenderer.invoke('dialog:pick-folder'),
  onMigrationProgress: (handler: (evt: unknown) => void) => {
    const listener = (_: unknown, payload: unknown) => handler(payload)
    ipcRenderer.on('migration:progress', listener)
    return () => ipcRenderer.off('migration:progress', listener)
  }
}

contextBridge.exposeInMainWorld('crucible', api)

export type CrucibleApi = typeof api
