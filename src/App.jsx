import { useEffect, lazy, Suspense } from 'react'
import { useAuthStore, useUIStore } from './store/useStore'
import { useAuth } from './hooks/useAuth'
import { useKeyboardShortcuts } from './hooks/useKeyboard'
import Sidebar from './components/layout/Sidebar'
import Topbar from './components/layout/Topbar'
import { Toaster } from 'react-hot-toast'

// Lazy-loaded pages
const AuthPage          = lazy(() => import('./pages/AuthPage'))
const DashboardPage     = lazy(() => import('./pages/DashboardPage'))
const TasksPage         = lazy(() => import('./pages/TasksPage'))
const PlannerPage       = lazy(() => import('./pages/PlannerPage'))
const ProgressPage      = lazy(() => import('./pages/ProgressPage'))
const ReportsPage       = lazy(() => import('./pages/ReportsPage'))
const FriendsPage       = lazy(() => import('./pages/FriendsPage'))
const LeaderboardPage   = lazy(() => import('./pages/LeaderboardPage'))
const NotificationsPage = lazy(() => import('./pages/NotificationsPage'))
const ProfilePage       = lazy(() => import('./pages/ProfilePage'))
const UsersPage         = lazy(() => import('./pages/UsersPage'))
const PomodoroPage      = lazy(() => import('./pages/PomodoroPage'))

const PAGE_MAP = {
  dashboard:     DashboardPage,
  tasks:         TasksPage,
  planner:       PlannerPage,
  progress:      ProgressPage,
  reports:       ReportsPage,
  friends:       FriendsPage,
  leaderboard:   LeaderboardPage,
  notifications: NotificationsPage,
  profile:       ProfilePage,
  users:         UsersPage,
  pomodoro:      PomodoroPage,
}

function PageLoader() {
  return (
    <div style={{ padding: 40 }}>
      {[200, 120, 160].map((h, i) => (
        <div key={i} style={{
          height: h, marginBottom: 16, borderRadius: 12,
          background: 'linear-gradient(90deg, var(--bg3) 25%, var(--bg4) 50%, var(--bg3) 75%)',
          backgroundSize: '800px 100%',
          animation: 'shimmer 1.5s infinite',
        }} />
      ))}
    </div>
  )
}

export default function App() {
  // ⚡ Call useAuth here at the TOP LEVEL so session init runs immediately
  const { user } = useAuth()
  const { isLoading } = useAuthStore()
  const { theme, activePage } = useUIStore()

  useKeyboardShortcuts()

  // Apply theme to <html>
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  // Page title
  useEffect(() => {
    const titles = {
      dashboard: 'Dashboard', tasks: 'Daily Tasks', planner: 'Planner',
      progress: 'Progress', reports: 'Reports', friends: 'Friends',
      leaderboard: 'Leaderboard', notifications: 'Notifications',
      profile: 'Profile', users: 'All Users', pomodoro: 'Focus Timer',
    }
    document.title = `FOCUSwin · ${titles[activePage] || 'App'}`
  }, [activePage])

  // Show spinner only briefly during session check
  if (isLoading) {
    return (
      <div style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center',
        justifyContent: 'center', background: 'var(--bg)',
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, marginBottom: 20 }}>
            FOCUS<span style={{ color: 'var(--accent2)' }}>win</span>
          </div>
          <div style={{
            width: 36, height: 36, border: '3px solid var(--bg4)',
            borderTopColor: 'var(--accent)', borderRadius: '50%',
            animation: 'spinSlow 0.7s linear infinite', margin: '0 auto',
          }} />
        </div>
      </div>
    )
  }

  // Not logged in → show auth page
  if (!user) {
    return (
      <>
        <Suspense fallback={<PageLoader />}>
          <AuthPage />
        </Suspense>
        <Toaster position="top-right" toastOptions={{
          duration: 3500,
          style: { background: 'var(--bg2)', color: 'var(--text)', border: '1px solid var(--border2)', fontFamily: 'var(--font-body)' },
        }} />
      </>
    )
  }

  const ActivePage = PAGE_MAP[activePage] || DashboardPage

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-area">
        <Topbar />
        <Suspense fallback={<PageLoader />}>
          <ActivePage key={activePage} />
        </Suspense>
      </div>
      <Toaster position="top-right" toastOptions={{
        duration: 3500,
        style: { background: 'var(--bg2)', color: 'var(--text)', border: '1px solid var(--border2)', fontFamily: 'var(--font-body)' },
      }} />
    </div>
  )
}
