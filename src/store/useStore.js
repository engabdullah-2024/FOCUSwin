import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// ─── AUTH STORE ──────────────────────────────────────────────
export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      profile: null,
      session: null,
      isLoading: false,
      setUser: (user) => set({ user }),
      setProfile: (profile) => set({ profile }),
      setSession: (session) => set({ session }),
      setLoading: (isLoading) => set({ isLoading }),
      logout: () => set({ user: null, profile: null, session: null }),
    }),
    { name: 'fw-auth', partialize: (s) => ({ user: s.user, profile: s.profile }) }
  )
)

// ─── TASKS STORE ─────────────────────────────────────────────
export const useTasksStore = create((set, get) => ({
  tasks: [],
  selectedDate: new Date().toISOString().split('T')[0],
  filter: 'all',
  isLoading: false,

  setTasks: (tasks) => set({ tasks }),
  setSelectedDate: (date) => set({ selectedDate: date }),
  setFilter: (filter) => set({ filter }),
  setLoading: (isLoading) => set({ isLoading }),

  addTask: (task) => set((s) => ({ tasks: [...s.tasks, task] })),
  updateTask: (id, updates) =>
    set((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)) })),
  removeTask: (id) => set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) })),

  getFiltered: () => {
    const { tasks, filter } = get()
    if (filter === 'all') return tasks
    return tasks.filter((t) => t.status === filter)
  },

  getStats: () => {
    const { tasks } = get()
    const total = tasks.length
    const done = tasks.filter((t) => t.status === 'done').length
    const missed = tasks.filter((t) => t.status === 'missed').length
    const pending = tasks.filter((t) => t.status === 'pending').length
    const pct = total > 0 ? Math.round((done / total) * 100) : 0
    return { total, done, missed, pending, pct }
  },
}))

// ─── UI STORE ────────────────────────────────────────────────
export const useUIStore = create(
  persist(
    (set) => ({
      theme: 'dark',
      sidebarOpen: false,
      activePage: 'dashboard',
      pomodoroMinimized: false,

      toggleTheme: () => set((s) => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      setActivePage: (page) => set({ activePage: page, sidebarOpen: false }),
      setPomodoroMinimized: (v) => set({ pomodoroMinimized: v }),
    }),
    { name: 'fw-ui', partialize: (s) => ({ theme: s.theme }) }
  )
)

// ─── NOTIFICATIONS STORE ─────────────────────────────────────
export const useNotifStore = create((set, get) => ({
  notifications: [],
  unreadCount: 0,

  setNotifications: (notifications) =>
    set({ notifications, unreadCount: notifications.filter((n) => !n.read).length }),
  addNotification: (n) =>
    set((s) => ({
      notifications: [n, ...s.notifications],
      unreadCount: s.unreadCount + (n.read ? 0 : 1),
    })),
  markRead: (id) =>
    set((s) => ({
      notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
      unreadCount: Math.max(0, s.unreadCount - 1),
    })),
  markAllRead: () =>
    set((s) => ({
      notifications: s.notifications.map((n) => ({ ...n, read: true })),
      unreadCount: 0,
    })),
}))

// ─── FRIENDS STORE ───────────────────────────────────────────
export const useFriendsStore = create((set) => ({
  friends: [],
  pendingRequests: [],
  setFriends: (friends) => set({ friends }),
  setPendingRequests: (pendingRequests) => set({ pendingRequests }),
  addFriend: (friend) => set((s) => ({ friends: [...s.friends, friend] })),
  removeFriend: (id) => set((s) => ({ friends: s.friends.filter((f) => f.id !== id) })),
}))

// ─── POMODORO STORE ──────────────────────────────────────────
export const usePomodoroStore = create((set, get) => ({
  isRunning: false,
  mode: 'focus',       // 'focus' | 'short' | 'long'
  secondsLeft: 25 * 60,
  sessions: 0,
  linkedTaskId: null,
  settings: { focus: 25, short: 5, long: 15 },

  setRunning: (isRunning) => set({ isRunning }),
  setMode: (mode) => {
    const { settings } = get()
    const mins = mode === 'focus' ? settings.focus : mode === 'short' ? settings.short : settings.long
    set({ mode, secondsLeft: mins * 60, isRunning: false })
  },
  tick: () => set((s) => ({ secondsLeft: Math.max(0, s.secondsLeft - 1) })),
  reset: () => {
    const { mode, settings } = get()
    const mins = mode === 'focus' ? settings.focus : mode === 'short' ? settings.short : settings.long
    set({ secondsLeft: mins * 60, isRunning: false })
  },
  complete: () => set((s) => ({ sessions: s.sessions + 1, isRunning: false })),
  setLinkedTask: (id) => set({ linkedTaskId: id }),
  updateSettings: (settings) => set({ settings }),
}))
