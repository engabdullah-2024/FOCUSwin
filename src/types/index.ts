import 'next-auth'

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      email: string
      name?: string | null
      image?: string | null
    }
  }

  interface User {
    id: string
    email: string
    name?: string | null
    image?: string | null
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string
  }
}

export interface UserProfile {
  id: string
  email: string
  fname: string
  lname: string
  phone?: string | null
  address?: string | null
  occupation: string
  university?: string | null
  universityId?: string | null
  wakeTime: string
  sleepTime: string
  workDays?: string | null
  thuClasses?: string | null
  friClasses?: string | null
  mainGoal?: string | null
  dailyGoal?: string | null
  weeklyTarget: number
  color: string
  avatarUrl?: string | null
  onlineAt?: Date | null
  createdAt: Date
  updatedAt: Date
}

export interface Task {
  id: string
  userId: string
  name: string
  startTime?: string | null
  endTime?: string | null
  priority: 'high' | 'medium' | 'low'
  category: string
  status: 'pending' | 'done' | 'missed'
  repeatType: 'none' | 'daily' | 'weekly' | 'weekdays'
  taskDate: string
  notes?: string | null
  createdAt: Date
  updatedAt: Date
}

export interface PomodoroSession {
  id: string
  userId: string
  taskId?: string | null
  duration: number
  completed: boolean
  startedAt: Date
  endedAt?: Date | null
}

export interface Friendship {
  id: string
  requester: string
  addressee: string
  status: 'pending' | 'accepted' | 'blocked'
  createdAt: Date
}

export interface Notification {
  id: string
  userId: string
  type: string
  title: string
  body?: string | null
  read: boolean
  createdAt: Date
}

export interface ProductivityLog {
  id: string
  userId: string
  logDate: string
  totalTasks: number
  doneTasks: number
  missedTasks: number
  pct: number
  streak: number
  createdAt: Date
}

export interface TaskStats {
  total: number
  done: number
  missed: number
  pending: number
  pct: number
}

export interface SignUpData {
  email: string
  password: string
  fname: string
  lname: string
}