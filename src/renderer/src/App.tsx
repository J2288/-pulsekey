import { useEffect } from 'react'
import { useStore } from './state/store'
import { Sidebar } from './components/Sidebar'
import { PlayerBar } from './components/PlayerBar'
import { LibraryPage } from './pages/LibraryPage'
import { DownloadPage } from './pages/DownloadPage'
import { SettingsPage } from './pages/SettingsPage'

export function App(): JSX.Element {
  const page = useStore((s) => s.page)
  const loadSettings = useStore((s) => s.loadSettings)

  useEffect(() => {
    loadSettings()
  }, [loadSettings])

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="app-content">
        {page === 'library' && <LibraryPage />}
        {page === 'download' && <DownloadPage />}
        {page === 'settings' && <SettingsPage />}
      </main>
      <PlayerBar />
    </div>
  )
}
