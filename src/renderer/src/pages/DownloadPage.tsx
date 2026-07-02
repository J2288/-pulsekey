import { useEffect, useState } from 'react'
import { useStore } from '../state/store'
import type { DownloadProgress, JamendoTrack } from '@shared/types'

export function DownloadPage(): JSX.Element {
  const settings = useStore((s) => s.settings)
  const results = useStore((s) => s.searchResults)
  const isSearching = useStore((s) => s.isSearching)
  const searchJamendo = useStore((s) => s.searchJamendo)

  const [query, setQuery] = useState('house')
  const [error, setError] = useState<string | null>(null)
  const [progress, setProgress] = useState<Record<string, DownloadProgress>>({})

  useEffect(() => {
    const unsubscribe = window.pulsekey.jamendo.onDownloadProgress((p) => {
      setProgress((prev) => ({ ...prev, [p.trackId]: p }))
    })
    return unsubscribe
  }, [])

  const handleSearch = async (): Promise<void> => {
    setError(null)
    try {
      await searchJamendo(query)
    } catch (err) {
      setError((err as Error).message)
    }
  }

  const handleDownload = async (track: JamendoTrack): Promise<void> => {
    setError(null)
    try {
      await window.pulsekey.jamendo.download(track)
    } catch (err) {
      setError((err as Error).message)
    }
  }

  if (!settings?.jamendoClientId) {
    return (
      <div className="page">
        <header className="page-header">
          <h1>Música libre de derechos (Jamendo)</h1>
        </header>
        <p className="empty-state">
          Configura tu Jamendo Client ID gratuito en Ajustes para buscar y descargar música con
          licencia Creative Commons.
        </p>
      </div>
    )
  }

  return (
    <div className="page">
      <header className="page-header">
        <h1>Música libre de derechos (Jamendo)</h1>
      </header>
      <p className="hint">
        Todas las pistas de Jamendo tienen licencia Creative Commons. Recuerda respetar la
        atribución exigida por cada licencia (se guarda automáticamente en el archivo descargado).
      </p>
      <div className="search-bar">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          placeholder="Buscar por género, mood o artista (ej: techno, deep house)"
        />
        <button onClick={handleSearch} disabled={isSearching}>
          {isSearching ? 'Buscando…' : 'Buscar'}
        </button>
      </div>
      {error && <p className="error-text">{error}</p>}

      <table className="track-table">
        <thead>
          <tr>
            <th>Título</th>
            <th>Artista</th>
            <th>Licencia</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {results.map((track) => {
            const state = progress[track.id]
            return (
              <tr key={track.id}>
                <td>{track.name}</td>
                <td>{track.artistName}</td>
                <td>
                  <a href={track.license} target="_blank" rel="noreferrer">
                    Ver licencia CC
                  </a>
                </td>
                <td>
                  {state?.status === 'done' ? (
                    <span className="tag-success">Descargado ✓</span>
                  ) : state?.status === 'error' ? (
                    <span className="tag-error" title={state.message}>
                      Error
                    </span>
                  ) : (
                    <button
                      onClick={() => handleDownload(track)}
                      disabled={!track.audioDownloadUrl || state?.status === 'downloading'}
                    >
                      {state?.status === 'downloading'
                        ? 'Descargando…'
                        : track.audioDownloadUrl
                          ? 'Descargar'
                          : 'No disponible'}
                    </button>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
