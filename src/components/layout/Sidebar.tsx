'use client'

import { useUIStore, useNotifStore } from '@/store'
import { useSession, signOut } from 'next-auth/react'

const NAV = [
  { section: 'Main' },
  { id: 'dashboard', icon: '⊞', label: 'Dashboard' },
  { id: 'tasks', icon: '✓', label: 'Daily Tasks' },
  { id: 'planner', icon: '📅', label: 'Planner' },
  { id: 'pomodoro', icon: '⏱', label: 'Focus Timer' },
  { section: 'Track' },
  { id: 'progress', icon: '📊', label: 'Progress' },
  { id: 'reports', icon: '📈', label: 'Reports' },
  { section: 'Social' },
  { id: 'friends', icon: '👥', label: 'Friends' },
  { id: 'leaderboard', icon: '🏆', label: 'Leaderboard' },
  { id: 'notifications', icon: '🔔', label: 'Notifications', badge: true },
  { section: 'Account' },
  { id: 'profile', icon: '👤', label: 'My Profile' },
  { id: 'users', icon: '🧑‍🤝‍🧑', label: 'All Users' },
]

export default function Sidebar() {
  const { data: session } = useSession()
  const { activePage, setActivePage, sidebarOpen, setSidebarOpen, theme, toggleTheme } = useUIStore()
  const { unreadCount } = useNotifStore()

  const profile = session?.user

  return (
    <>
      {sidebarOpen && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 99 }}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        style={{
          width: 'var(--sidebar-w)',
          minHeight: '100vh',
          background: 'var(--bg2)',
          borderRight: '1px solid var(--border)',
          display: 'flex',
          flexDirection: 'column',
          position: 'fixed',
          top: 0,
          left: 0,
          bottom: 0,
          zIndex: 100,
          transform: sidebarOpen ? 'none' : undefined,
          transition: 'transform 0.3s ease',
        }}
      >
        <div style={{ padding: '18px 20px 14px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <div
              style={{
                width: 34,
                height: 34,
                background: 'var(--accent)',
                borderRadius: 9,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: 'var(--font-display)',
                fontSize: 17,
                color: '#fff',
                fontWeight: 700,
              }}
            >
              F
            </div>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 17, letterSpacing: '-0.2px' }}>
                FOCUS<span style={{ color: 'var(--accent2)' }}>win</span>
              </div>
              <div style={{ fontSize: 11, color: 'var(--text3)' }}>Smart Productivity</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <div className="avatar avatar-sm" style={{ background: 'var(--accent)' }}>
              {profile?.name?.charAt(0) || 'U'}
            </div>
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontWeight: 600,
                  fontSize: 13,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {profile?.name?.split(' ')[0] || 'User'}
              </div>
              <div style={{ fontSize: 11, color: 'var(--text3)' }}>Student</div>
            </div>
          </div>
        </div>

        <nav style={{ flex: 1, padding: '10px 8px', overflowY: 'auto' }}>
          {NAV.map((item: any, i: number) => {
            if (item.section)
              return (
                <div
                  key={i}
                  style={{
                    fontSize: 11,
                    color: 'var(--text3)',
                    fontWeight: 700,
                    letterSpacing: '0.8px',
                    textTransform: 'uppercase',
                    padding: '12px 10px 5px',
                  }}
                >
                  {item.section}
                </div>
              )
            const isActive = activePage === item.id
            return (
              <div
                key={item.id}
                onClick={() => setActivePage(item.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 9,
                  padding: '8px 11px',
                  borderRadius: 'var(--radius-sm)',
                  cursor: 'pointer',
                  marginBottom: 1,
                  color: isActive ? 'var(--accent2)' : 'var(--text2)',
                  background: isActive ? 'rgba(108,99,255,0.14)' : 'transparent',
                  fontSize: 14,
                  fontWeight: isActive ? 600 : 500,
                  transition: 'all 0.15s',
                }}
                onMouseEnter={(e) => {
                  if (!isActive) e.currentTarget.style.background = 'var(--bg3)'
                }}
                onMouseLeave={(e) => {
                  if (!isActive) e.currentTarget.style.background = 'transparent'
                }}
              >
                <span style={{ fontSize: 16, width: 18, textAlign: 'center' }}>{item.icon}</span>
                <span style={{ flex: 1 }}>{item.label}</span>
                {item.badge && unreadCount > 0 && (
                  <span
                    style={{
                      background: 'var(--accent)',
                      color: '#fff',
                      fontSize: 10,
                      padding: '2px 6px',
                      borderRadius: 10,
                      fontWeight: 700,
                    }}
                  >
                    {unreadCount}
                  </span>
                )}
              </div>
            )
          })}
        </nav>

        <div
          style={{
            padding: '10px 8px',
            borderTop: '1px solid var(--border)',
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
          }}
        >
          <button className="btn btn-secondary btn-sm btn-full" onClick={toggleTheme}>
            {theme === 'dark' ? '☀️' : '🌙'} {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
          </button>
          <button className="btn btn-danger btn-sm btn-full" onClick={() => signOut()}>
            ← Sign Out
          </button>
        </div>
      </aside>
    </>
  )
}