'use client'

import { useUIStore } from '@/store'

export default function Topbar() {
  const { activePage, sidebarOpen, setSidebarOpen } = useUIStore()

  const titles: Record<string, string> = {
    dashboard: 'Dashboard',
    tasks: 'Daily Tasks',
    planner: 'Planner',
    progress: 'Progress',
    reports: 'Reports',
    friends: 'Friends',
    leaderboard: 'Leaderboard',
    notifications: 'Notifications',
    profile: 'My Profile',
    users: 'All Users',
    pomodoro: 'Focus Timer',
  }

  return (
    <header
      style={{
        height: 60,
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        padding: '0 24px',
        background: 'var(--bg2)',
        position: 'sticky',
        top: 0,
        zIndex: 50,
      }}
    >
      <button
        className="btn btn-ghost btn-icon"
        onClick={() => setSidebarOpen(!sidebarOpen)}
        style={{ marginRight: 12, display: 'none' }}
      >
        ☰
      </button>
      <h1
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: 20,
          fontWeight: 400,
        }}
      >
        {titles[activePage] || 'FOCUSwin'}
      </h1>
    </header>
  )
}