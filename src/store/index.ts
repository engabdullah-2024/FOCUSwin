'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// ─── UI STORE ────────────────────────────────────────────────
export const useUIStore = create(
  persist(
    (set) => ({
      theme: 'dark',
      sidebarOpen: false,
      activePage: 'dashboard',
      pomodoroMinimized: false,

      toggleTheme: () => set((s) => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),
      setSidebarOpen: (open: boolean) => set({ sidebarOpen: open }),
      setActivePage: (page: string) => set({ activePage: page, sidebarOpen: false }),
      setPomodoroMinimized: (v: boolean) => set({ pomodoroMinimized: v }),
    }),
    { name: 'fw-ui', partialize: (s) => ({ theme: s.theme }) }
  )
)

// ─── NOTIFICATIONS STORE ─────────────────────────────────────
export const useNotifStore = create((set) => ({
  notifications: [],
  unreadCount: 0,

  setNotifications: (notifications: any[]) =>
    set({ notifications, unreadCount: notifications.filter((n: any) => !n.read).length }),
  addNotification: (n: any) =>
    set((s) => ({
      notifications: [n, ...s.notifications],
      unreadCount: s.unreadCount + (n.read ? 0 : 1),
    })),
  markRead: (id: string) =>
    set((s) => ({
      notifications: s.notifications.map((n: any) => (n.id === id ? { ...n, read: true } : n)),
      unreadCount: Math.max(0, s.unreadCount - 1),
    })),
  markAllRead: () =>
    set((s) => ({
      notifications: s.notifications.map((n: any) => ({ ...n, read: true })),
      unreadCount: 0,
    })),
}))

// ─── FRIENDS STORE ───────────────────────────────────────────
export const useFriendsStore = create((set) => ({
  friends: [],
  pendingRequests: [],
  setFriends: (friends: any[]) => set({ friends }),
  setPendingRequests: (pendingRequests: any[]) => set({ pendingRequests }),
  addFriend: (friend: any) => set((s) => ({ friends: [...s.friends, friend] })),
  removeFriend: (id: string) => set((s) => ({ friends: s.friends.filter((f: any) => f.id !== id) })),
}))

// ─── POMODORO STORE ──────────────────────────────────────────
export const usePomodoroStore = create((set, get) => ({
  isRunning: false,
  mode: 'focus' as 'focus' | 'short' | 'long',
  secondsLeft: 25 * 60,
  sessions: 0,
  linkedTaskId: null as string | null,
  settings: { focus: 25, short: 5, long: 15 },

  setRunning: (isRunning: boolean) => set({ isRunning }),
  setMode: (mode: 'focus' | 'short' | 'long') => {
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
  setLinkedTask: (id: string | null) => set({ linkedTaskId: id }),
  updateSettings: (settings: { focus: number; short: number; long: number }) => set({ settings }),
}))

// ─── TASKS STORE ─────────────────────────────────────────────
export const useTasksStore = create((set, get) => ({
  tasks: [] as any[],
  selectedDate: new Date().toISOString().split('T')[0],
  filter: 'all',
  isLoading: false,

  setTasks: (tasks: any[]) => set({ tasks }),
  setSelectedDate: (date: string) => set({ selectedDate: date }),
  setFilter: (filter: string) => set({ filter }),
  setLoading: (isLoading: boolean) => set({ isLoading }),

  addTask: (task: any) => set((s) => ({ tasks: [...s.tasks, task] })),
  updateTask: (id: string, updates: any) =>
    set((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)) })),
  removeTask: (id: string) => set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) })),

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