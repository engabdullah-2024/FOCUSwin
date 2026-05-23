import { useUIStore, useNotifStore } from '../../store/useStore'
import { format } from 'date-fns'

const PAGE_TITLES = {
  dashboard: 'Dashboard', tasks: 'Daily Tasks', planner: 'Planner',
  progress: 'Progress', reports: 'Reports', friends: 'Friends',
  leaderboard: 'Leaderboard', notifications: 'Notifications',
  profile: 'My Profile', users: 'All Users', pomodoro: 'Focus Timer',
}

export default function Topbar() {
  const { activePage, setSidebarOpen, toggleTheme, theme } = useUIStore()
  const { unreadCount } = useNotifStore()

  return (
    <header style={{
      background: 'var(--bg2)', borderBottom: '1px solid var(--border)',
      padding: '13px 28px', display: 'flex', alignItems: 'center',
      justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 50,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        {/* Hamburger — mobile only */}
        <button
          className="btn-icon"
          onClick={() => setSidebarOpen(true)}
          style={{ display: 'none' }}
          id="hamburger"
        >☰</button>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 20 }}>
          {PAGE_TITLES[activePage] || 'FOCUSwin'}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ fontSize: 13, color: 'var(--text2)' }}>
          {format(new Date(), 'EEE, MMM d yyyy')}
        </div>
        <button className="btn-icon" onClick={toggleTheme} title="Toggle theme (Alt+M)">
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>
        <div style={{ position: 'relative' }}>
          <button className="btn-icon" title="Keyboard shortcuts: Alt+D/T/P/F/R">⌨️</button>
        </div>
      </div>

      <style>{`
        @media(max-width:900px){
          #hamburger { display:flex !important; }
        }
      `}</style>
    </header>
  )
}
