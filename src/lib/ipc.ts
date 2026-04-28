import type { CrucibleApi } from '../../electron/preload'

declare global {
  interface Window {
    crucible: CrucibleApi
  }
}

export const ipc = window.crucible
