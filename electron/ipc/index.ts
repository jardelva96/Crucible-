import { ipcMain, dialog } from 'electron'
import { detectProject } from './project'
import { listPairs } from './catalog'
import { startMigration, getMigrationStatus, listMigrations } from './migration'

export function registerIpcHandlers(): void {
  ipcMain.handle('project:detect', (_, path: string) => detectProject(path))
  ipcMain.handle('catalog:list-pairs', () => listPairs())
  ipcMain.handle('migration:start', (_, opts) => startMigration(opts))
  ipcMain.handle('migration:status', (_, id: string) => getMigrationStatus(id))
  ipcMain.handle('migration:list', () => listMigrations())

  ipcMain.handle('dialog:pick-folder', async () => {
    const res = await dialog.showOpenDialog({ properties: ['openDirectory'] })
    return res.canceled ? null : res.filePaths[0]
  })
}
