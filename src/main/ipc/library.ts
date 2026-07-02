import { dialog, ipcMain } from 'electron'
import { createHash } from 'crypto'
import { promises as fs } from 'fs'
import path from 'path'
import { parseFile } from 'music-metadata'
import NodeID3 from 'node-id3'
import type { Track, TrackAnalysisResult, TrackTagUpdate } from '@shared/types'
import { getSettings } from './settings'

const AUDIO_EXTENSIONS = new Set(['.mp3', '.wav', '.flac', '.m4a', '.aac', '.ogg'])

async function walk(dir: string, out: string[]): Promise<void> {
  let entries: import('fs').Dirent[]
  try {
    entries = await fs.readdir(dir, { withFileTypes: true })
  } catch {
    return
  }
  for (const entry of entries) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      await walk(full, out)
    } else if (AUDIO_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
      out.push(full)
    }
  }
}

function trackId(filePath: string): string {
  return createHash('sha1').update(filePath).digest('hex')
}

async function readTrack(filePath: string): Promise<Track> {
  try {
    const meta = await parseFile(filePath, { duration: true, skipCovers: true })
    const stat = await fs.stat(filePath)
    return {
      id: trackId(filePath),
      filePath,
      title: meta.common.title ?? path.parse(filePath).name,
      artist: meta.common.artist ?? 'Unknown artist',
      album: meta.common.album ?? '',
      genre: meta.common.genre?.[0] ?? '',
      durationSec: meta.format.duration ?? 0,
      bpm: meta.common.bpm ?? null,
      musicalKey: meta.common.key ?? null,
      addedAt: stat.birthtimeMs || stat.ctimeMs
    }
  } catch {
    const stat = await fs.stat(filePath)
    return {
      id: trackId(filePath),
      filePath,
      title: path.parse(filePath).name,
      artist: 'Unknown artist',
      album: '',
      genre: '',
      durationSec: 0,
      bpm: null,
      musicalKey: null,
      addedAt: stat.birthtimeMs || stat.ctimeMs
    }
  }
}

export function registerLibraryIpc(): void {
  ipcMain.handle('library:pickFolder', async () => {
    const result = await dialog.showOpenDialog({ properties: ['openDirectory'] })
    if (result.canceled || result.filePaths.length === 0) return null
    return result.filePaths[0]
  })

  ipcMain.handle('library:scan', async (_event, folders: string[]) => {
    const files: string[] = []
    for (const folder of folders) {
      await walk(folder, files)
    }
    const tracks = await Promise.all(files.map(readTrack))
    return tracks
  })

  ipcMain.handle('library:updateTags', async (_event, update: TrackTagUpdate) => {
    const ext = path.extname(update.filePath).toLowerCase()
    if (ext === '.mp3') {
      const tags: NodeID3.Tags = {}
      if (update.title !== undefined) tags.title = update.title
      if (update.artist !== undefined) tags.artist = update.artist
      if (update.album !== undefined) tags.album = update.album
      if (update.genre !== undefined) tags.genre = update.genre
      NodeID3.update(tags, update.filePath)
    }
    return readTrack(update.filePath)
  })

  ipcMain.handle('library:saveAnalysis', async (_event, result: TrackAnalysisResult) => {
    const ext = path.extname(result.filePath).toLowerCase()
    if (ext === '.mp3') {
      const tags: NodeID3.Tags = {}
      if (result.bpm) tags.bpm = String(Math.round(result.bpm))
      if (result.musicalKey) tags.initialKey = result.musicalKey
      NodeID3.update(tags, result.filePath)
    }
    return result
  })

  ipcMain.handle('library:exportPlaylist', async (_event, trackPaths: string[]) => {
    const result = await dialog.showSaveDialog({
      defaultPath: 'pulsekey-crate.m3u8',
      filters: [{ name: 'Playlist', extensions: ['m3u8'] }]
    })
    if (result.canceled || !result.filePath) return null
    const content = ['#EXTM3U', ...trackPaths].join('\n')
    await fs.writeFile(result.filePath, content, 'utf-8')
    return result.filePath
  })

  ipcMain.handle('library:currentFolders', () => getSettings().libraryFolders)
}
