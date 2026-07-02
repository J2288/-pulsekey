import { useEffect } from 'react'
import { useStore } from '../state/store'
import { TrackTable } from '../components/TrackTable'

export function LibraryPage(): JSX.Element {
  const settings = useStore((s) => s.settings)
  const tracks = useStore((s) => s.tracks)
  const isScanning = useStore((s) => s.isScanning)
  const scanLibrary = useStore((s) => s.scanLibrary)
  const addLibraryFolder = useStore((s) => s.addLibraryFolder)

  useEffect(() => {
    if (settings && settings.libraryFolders.length > 0 && tracks.length === 0) {
      scanLibrary()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings])

  const exportPlaylist = async (): Promise<void> => {
    await window.pulsekey.library.exportPlaylist(tracks.map((t) => t.filePath))
  }

  return (
    <div className="page">
      <header className="page-header">
        <h1>Mi biblioteca</h1>
        <div className="page-actions">
          <button onClick={addLibraryFolder}>+ Agregar carpeta</button>
          <button onClick={scanLibrary} disabled={isScanning}>
            {isScanning ? 'Escaneando…' : 'Actualizar'}
          </button>
          <button onClick={exportPlaylist} disabled={tracks.length === 0}>
            Exportar crate (M3U)
          </button>
        </div>
      </header>

      {settings && settings.libraryFolders.length > 0 && (
        <div className="folder-chips">
          {settings.libraryFolders.map((f) => (
            <span key={f} className="chip">
              {f}
            </span>
          ))}
        </div>
      )}

      <TrackTable tracks={tracks} />
    </div>
  )
}
