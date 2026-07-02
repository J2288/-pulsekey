export interface Track {
  id: string
  filePath: string
  title: string
  artist: string
  album: string
  genre: string
  durationSec: number
  bpm: number | null
  musicalKey: string | null
  addedAt: number
}

export interface TrackTagUpdate {
  filePath: string
  title?: string
  artist?: string
  album?: string
  genre?: string
}

export interface TrackAnalysisResult {
  filePath: string
  bpm: number | null
  musicalKey: string | null
}

export interface AppSettings {
  jamendoClientId: string
  libraryFolders: string[]
  downloadFolder: string
}

export interface JamendoTrack {
  id: string
  name: string
  artistName: string
  albumName: string
  durationSec: number
  audioUrl: string
  audioDownloadUrl: string
  license: string
  shareUrl: string
  imageUrl: string
}

export interface JamendoSearchParams {
  query: string
  tags: string
  order: 'popularity_total' | 'relevance' | 'releasedate_desc'
  limit: number
}

export interface DownloadProgress {
  trackId: string
  status: 'downloading' | 'done' | 'error'
  message?: string
  destPath?: string
}
