import { contextBridge, ipcRenderer } from 'electron'
import type {
  AppSettings,
  DownloadProgress,
  JamendoSearchParams,
  JamendoTrack,
  Track,
  TrackAnalysisResult,
  TrackTagUpdate
} from '@shared/types'

const api = {
  auth: {
    hasAccount: (): Promise<boolean> => ipcRenderer.invoke('auth:hasAccount'),
    register: (username: string, password: string): Promise<{ username: string }> =>
      ipcRenderer.invoke('auth:register', { username, password }),
    login: (username: string, password: string): Promise<{ username: string }> =>
      ipcRenderer.invoke('auth:login', { username, password }),
    resetAccount: (): Promise<boolean> => ipcRenderer.invoke('auth:resetAccount')
  },
  settings: {
    get: (): Promise<AppSettings> => ipcRenderer.invoke('settings:get'),
    update: (patch: Partial<AppSettings>): Promise<AppSettings> =>
      ipcRenderer.invoke('settings:update', patch)
  },
  library: {
    pickFolder: (): Promise<string | null> => ipcRenderer.invoke('library:pickFolder'),
    scan: (folders: string[]): Promise<Track[]> => ipcRenderer.invoke('library:scan', folders),
    updateTags: (update: TrackTagUpdate): Promise<Track> =>
      ipcRenderer.invoke('library:updateTags', update),
    saveAnalysis: (result: TrackAnalysisResult): Promise<TrackAnalysisResult> =>
      ipcRenderer.invoke('library:saveAnalysis', result),
    exportPlaylist: (trackPaths: string[]): Promise<string | null> =>
      ipcRenderer.invoke('library:exportPlaylist', trackPaths)
  },
  jamendo: {
    search: (params: JamendoSearchParams): Promise<JamendoTrack[]> =>
      ipcRenderer.invoke('jamendo:search', params),
    download: (track: JamendoTrack): Promise<string> =>
      ipcRenderer.invoke('jamendo:download', track),
    onDownloadProgress: (cb: (progress: DownloadProgress) => void): (() => void) => {
      const listener = (_event: Electron.IpcRendererEvent, progress: DownloadProgress): void =>
        cb(progress)
      ipcRenderer.on('jamendo:downloadProgress', listener)
      return () => ipcRenderer.removeListener('jamendo:downloadProgress', listener)
    }
  }
}

export type PulseKeyApi = typeof api

contextBridge.exposeInMainWorld('pulsekey', api)
