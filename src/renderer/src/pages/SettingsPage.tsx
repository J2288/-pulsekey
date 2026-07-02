import { useState } from 'react'
import { useStore } from '../state/store'

export function SettingsPage(): JSX.Element {
  const settings = useStore((s) => s.settings)
  const updateSettings = useStore((s) => s.updateSettings)
  const [clientId, setClientId] = useState(settings?.jamendoClientId ?? '')
  const [saved, setSaved] = useState(false)

  const handlePickDownloadFolder = async (): Promise<void> => {
    const folder = await window.pulsekey.library.pickFolder()
    if (folder) await updateSettings({ downloadFolder: folder })
  }

  const handleSaveClientId = async (): Promise<void> => {
    await updateSettings({ jamendoClientId: clientId.trim() })
    setSaved(true)
    setTimeout(() => setSaved(false), 1500)
  }

  return (
    <div className="page">
      <header className="page-header">
        <h1>Ajustes</h1>
      </header>

      <section className="settings-section">
        <h2>Jamendo Client ID</h2>
        <p className="hint">
          Regístrate gratis en{' '}
          <a href="https://devportal.jamendo.com" target="_blank" rel="noreferrer">
            devportal.jamendo.com
          </a>{' '}
          para obtener tu Client ID y buscar/descargar música con licencia Creative Commons.
        </p>
        <div className="search-bar">
          <input value={clientId} onChange={(e) => setClientId(e.target.value)} placeholder="Client ID" />
          <button onClick={handleSaveClientId}>{saved ? 'Guardado ✓' : 'Guardar'}</button>
        </div>
      </section>

      <section className="settings-section">
        <h2>Carpeta de descargas</h2>
        <p className="hint">{settings?.downloadFolder}</p>
        <button onClick={handlePickDownloadFolder}>Cambiar carpeta</button>
      </section>

      <section className="settings-section">
        <h2>Carpetas de biblioteca</h2>
        {settings?.libraryFolders.length ? (
          <ul>
            {settings.libraryFolders.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        ) : (
          <p className="hint">Aún no agregaste carpetas. Hazlo desde "Mi biblioteca".</p>
        )}
      </section>
    </div>
  )
}
