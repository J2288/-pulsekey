import { create } from 'zustand'
import type { AppSettings, JamendoTrack, Track } from '@shared/types'

export type Page = 'library' | 'download' | 'settings'

export type AuthStatus = 'loading' | 'needsRegister' | 'needsLogin' | 'authenticated'

interface AuthState {
  status: AuthStatus
  username: string | null
}

interface PulseKeyState {
  page: Page
  setPage: (page: Page) => void

  auth: AuthState
  initAuth: () => Promise<void>
  register: (username: string, password: string) => Promise<void>
  login: (username: string, password: string) => Promise<void>
  logout: () => void
  resetAccount: () => Promise<void>

  settings: AppSettings | null
  loadSettings: () => Promise<void>
  updateSettings: (patch: Partial<AppSettings>) => Promise<void>

  tracks: Track[]
  isScanning: boolean
  analyzingIds: Set<string>
  scanLibrary: () => Promise<void>
  addLibraryFolder: () => Promise<void>
  analyzeTrack: (track: Track) => Promise<void>
  updateTrack: (track: Track) => void

  searchResults: JamendoTrack[]
  isSearching: boolean
  searchJamendo: (query: string) => Promise<void>

  nowPlaying: Track | null
  setNowPlaying: (track: Track | null) => void
}

export const useStore = create<PulseKeyState>((set, get) => ({
  page: 'library',
  setPage: (page) => set({ page }),

  auth: { status: 'loading', username: null },
  initAuth: async () => {
    const hasAccount = await window.pulsekey.auth.hasAccount()
    set({ auth: { status: hasAccount ? 'needsLogin' : 'needsRegister', username: null } })
  },
  register: async (username, password) => {
    const result = await window.pulsekey.auth.register(username, password)
    set({ auth: { status: 'authenticated', username: result.username } })
  },
  login: async (username, password) => {
    const result = await window.pulsekey.auth.login(username, password)
    set({ auth: { status: 'authenticated', username: result.username } })
  },
  logout: () => set({ auth: { status: 'needsLogin', username: null } }),
  resetAccount: async () => {
    await window.pulsekey.auth.resetAccount()
    set({ auth: { status: 'needsRegister', username: null } })
  },

  settings: null,
  loadSettings: async () => {
    const settings = await window.pulsekey.settings.get()
    set({ settings })
  },
  updateSettings: async (patch) => {
    const settings = await window.pulsekey.settings.update(patch)
    set({ settings })
  },

  tracks: [],
  isScanning: false,
  analyzingIds: new Set(),
  scanLibrary: async () => {
    const folders = get().settings?.libraryFolders ?? []
    if (folders.length === 0) return
    set({ isScanning: true })
    try {
      const tracks = await window.pulsekey.library.scan(folders)
      set({ tracks })
    } finally {
      set({ isScanning: false })
    }
  },
  addLibraryFolder: async () => {
    const folder = await window.pulsekey.library.pickFolder()
    if (!folder) return
    const current = get().settings?.libraryFolders ?? []
    if (current.includes(folder)) return
    await get().updateSettings({ libraryFolders: [...current, folder] })
    await get().scanLibrary()
  },
  analyzeTrack: async (track) => {
    const analyzingIds = new Set(get().analyzingIds)
    analyzingIds.add(track.id)
    set({ analyzingIds })
    try {
      const { analyzeAudioFile } = await import('../audio/analyze')
      const result = await analyzeAudioFile(track.filePath)
      const saved = await window.pulsekey.library.saveAnalysis({
        filePath: track.filePath,
        bpm: result.bpm,
        musicalKey: result.camelot ? `${result.camelot} (${result.musicalKey})` : result.musicalKey
      })
      get().updateTrack({ ...track, bpm: saved.bpm, musicalKey: saved.musicalKey })
    } finally {
      const next = new Set(get().analyzingIds)
      next.delete(track.id)
      set({ analyzingIds: next })
    }
  },
  updateTrack: (track) => {
    set({ tracks: get().tracks.map((t) => (t.id === track.id ? track : t)) })
  },

  searchResults: [],
  isSearching: false,
  searchJamendo: async (query) => {
    set({ isSearching: true })
    try {
      const results = await window.pulsekey.jamendo.search({
        query,
        tags: '',
        order: 'popularity_total',
        limit: 30
      })
      set({ searchResults: results })
    } finally {
      set({ isSearching: false })
    }
  },

  nowPlaying: null,
  setNowPlaying: (track) => set({ nowPlaying: track })
}))
