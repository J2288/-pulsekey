import { useEffect } from 'react'
import { useStore } from './state/store'
import { Sidebar } from './components/Sidebar'
import { PlayerBar } from './components/PlayerBar'
import { LibraryPage } from './pages/LibraryPage'
import { DownloadPage } from './pages/DownloadPage'
import { SettingsPage } from './pages/SettingsPage'
import { AuthPage } from './pages/AuthPage'

export function App(): JSX.Element {
  const page = useStore((s) => s.page)
  const auth = useStore((s) => s.auth)
  const initAuth = useStore((s) => s.initAuth)
  const loadSettings = useStore((s) => s.loadSettings)

  useEffect(() => {
    initAuth()
  }, [initAuth])

  useEffect(() => {
    if (auth.status === 'authenticated') loadSettings()
  }, [auth.status, loadSettings])

  if (auth.status === 'loading') {
    return <div className="auth-screen" />
  }

  if (auth.status !== 'authenticated') {
    return <AuthPage />
  }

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
