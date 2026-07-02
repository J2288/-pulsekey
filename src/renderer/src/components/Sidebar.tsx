import { useStore, type Page } from '../state/store'

const ITEMS: { id: Page; label: string; icon: string }[] = [
  { id: 'library', label: 'Mi biblioteca', icon: '♫' },
  { id: 'download', label: 'Música libre (CC)', icon: '⤓' },
  { id: 'settings', label: 'Ajustes', icon: '⚙' }
]

export function Sidebar(): JSX.Element {
  const page = useStore((s) => s.page)
  const setPage = useStore((s) => s.setPage)
  const username = useStore((s) => s.auth.username)
  const logout = useStore((s) => s.logout)

  return (
    <nav className="sidebar">
      <div className="brand">PulseKey</div>
      {ITEMS.map((item) => (
        <button
          key={item.id}
          className={`sidebar-item ${page === item.id ? 'active' : ''}`}
          onClick={() => setPage(item.id)}
        >
          <span className="sidebar-icon">{item.icon}</span>
          {item.label}
        </button>
      ))}
      <div className="sidebar-footer">
        <span className="sidebar-user">{username}</span>
        <button className="sidebar-item" onClick={logout}>
          <span className="sidebar-icon">⏻</span>
          Cerrar sesión
        </button>
      </div>
    </nav>
  )
}
