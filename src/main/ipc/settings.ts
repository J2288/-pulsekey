import { app, ipcMain } from 'electron'
import Store from 'electron-store'
import type { AppSettings } from '@shared/types'

const defaults: AppSettings = {
  jamendoClientId: '',
  libraryFolders: [],
  downloadFolder: app.getPath('downloads')
}

const store = new Store<AppSettings>({ name: 'pulsekey-settings', defaults })

export function getSettings(): AppSettings {
  return {
    jamendoClientId: store.get('jamendoClientId'),
    libraryFolders: store.get('libraryFolders'),
    downloadFolder: store.get('downloadFolder')
  }
}

export function registerSettingsIpc(): void {
  ipcMain.handle('settings:get', () => getSettings())

  ipcMain.handle('settings:update', (_event, patch: Partial<AppSettings>) => {
    for (const [key, value] of Object.entries(patch)) {
      store.set(key as keyof AppSettings, value as never)
    }
    return getSettings()
  })
}
