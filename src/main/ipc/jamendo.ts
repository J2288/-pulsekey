import { ipcMain, BrowserWindow } from 'electron'
import { promises as fs } from 'fs'
import path from 'path'
import NodeID3 from 'node-id3'
import type { JamendoSearchParams, JamendoTrack, DownloadProgress } from '@shared/types'
import { getSettings } from './settings'

const JAMENDO_API = 'https://api.jamendo.com/v3.0'

interface JamendoApiTrack {
  id: string
  name: string
  artist_name: string
  album_name: string
  duration: number
  audio: string
  audiodownload: string
  audiodownload_allowed: boolean
  license_ccurl: string
  shareurl: string
  image: string
}

function mapTrack(t: JamendoApiTrack): JamendoTrack {
  return {
    id: t.id,
    name: t.name,
    artistName: t.artist_name,
    albumName: t.album_name,
    durationSec: t.duration,
    audioUrl: t.audio,
    audioDownloadUrl: t.audiodownload_allowed ? t.audiodownload : '',
    license: t.license_ccurl,
    shareUrl: t.shareurl,
    imageUrl: t.image
  }
}

function sanitizeFilename(name: string): string {
  return name.replace(/[\\/:*?"<>|]/g, '_').trim()
}

export function registerJamendoIpc(): void {
  ipcMain.handle('jamendo:search', async (_event, params: JamendoSearchParams) => {
    const { jamendoClientId } = getSettings()
    if (!jamendoClientId) {
      throw new Error('Falta configurar tu Jamendo Client ID en Ajustes (gratis en devportal.jamendo.com).')
    }
    const url = new URL(`${JAMENDO_API}/tracks/`)
    url.searchParams.set('client_id', jamendoClientId)
    url.searchParams.set('format', 'json')
    url.searchParams.set('limit', String(params.limit || 30))
    url.searchParams.set('order', params.order || 'popularity_total')
    url.searchParams.set('audioformat', 'mp32')
    url.searchParams.set('include', 'licenses')
    if (params.query) url.searchParams.set('namesearch', params.query)
    if (params.tags) url.searchParams.set('tags', params.tags)

    const res = await fetch(url.toString())
    if (!res.ok) {
      throw new Error(`Jamendo API error: ${res.status} ${res.statusText}`)
    }
    const json = (await res.json()) as { results: JamendoApiTrack[] }
    return json.results.map(mapTrack)
  })

  ipcMain.handle('jamendo:download', async (event, track: JamendoTrack) => {
    const sender = BrowserWindow.fromWebContents(event.sender)
    const emit = (progress: DownloadProgress): void => {
      sender?.webContents.send('jamendo:downloadProgress', progress)
    }

    if (!track.audioDownloadUrl) {
      emit({ trackId: track.id, status: 'error', message: 'El artista no habilitó la descarga de esta pista.' })
      throw new Error('Descarga no permitida para esta pista por su autor.')
    }

    const { downloadFolder } = getSettings()
    await fs.mkdir(downloadFolder, { recursive: true })
    const fileName = sanitizeFilename(`${track.artistName} - ${track.name}.mp3`)
    const destPath = path.join(downloadFolder, fileName)

    emit({ trackId: track.id, status: 'downloading' })
    try {
      const res = await fetch(track.audioDownloadUrl)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const buffer = Buffer.from(await res.arrayBuffer())
      await fs.writeFile(destPath, buffer)

      NodeID3.update(
        {
          title: track.name,
          artist: track.artistName,
          album: track.albumName,
          comment: {
            language: 'eng',
            text: `Licencia: ${track.license} | Fuente: ${track.shareUrl} | Descargado con PulseKey`
          }
        },
        destPath
      )

      emit({ trackId: track.id, status: 'done', destPath })
      return destPath
    } catch (err) {
      emit({ trackId: track.id, status: 'error', message: (err as Error).message })
      throw err
    }
  })
}
