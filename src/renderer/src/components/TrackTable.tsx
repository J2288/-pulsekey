import type { Track } from '@shared/types'
import { useStore } from '../state/store'

function formatDuration(seconds: number): string {
  if (!seconds) return '--:--'
  const m = Math.floor(seconds / 60)
  const s = Math.round(seconds % 60)
  return `${m}:${s.toString().padStart(2, '0')}`
}

interface Props {
  tracks: Track[]
}

export function TrackTable({ tracks }: Props): JSX.Element {
  const analyzingIds = useStore((s) => s.analyzingIds)
  const analyzeTrack = useStore((s) => s.analyzeTrack)
  const setNowPlaying = useStore((s) => s.setNowPlaying)

  if (tracks.length === 0) {
    return <p className="empty-state">No hay pistas todavía. Agrega una carpeta para empezar.</p>
  }

  return (
    <table className="track-table">
      <thead>
        <tr>
          <th></th>
          <th>Título</th>
          <th>Artista</th>
          <th>Álbum</th>
          <th>Duración</th>
          <th>BPM</th>
          <th>Tonalidad</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        {tracks.map((track) => (
          <tr key={track.id}>
            <td>
              <button className="icon-btn" onClick={() => setNowPlaying(track)} title="Reproducir">
                ▶
              </button>
            </td>
            <td>{track.title}</td>
            <td>{track.artist}</td>
            <td>{track.album}</td>
            <td>{formatDuration(track.durationSec)}</td>
            <td>{track.bpm ? track.bpm.toFixed(1) : '—'}</td>
            <td>{track.musicalKey ?? '—'}</td>
            <td>
              <button
                className="icon-btn"
                disabled={analyzingIds.has(track.id)}
                onClick={() => analyzeTrack(track)}
                title="Detectar BPM y tonalidad"
              >
                {analyzingIds.has(track.id) ? '…' : '🎚'}
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
