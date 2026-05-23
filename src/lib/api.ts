const API_BASE = '/api'

async function fetchAPI<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }))
    throw new Error(error.error || 'Request failed')
  }

  return response.json()
}

export const authAPI = {
  register: (data: { email: string; password: string; fname: string; lname: string }) =>
    fetchAPI('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
}

export const profilesAPI = {
  get: (id: string) => fetchAPI(`/profiles/${id}`),
  update: (id: string, data: any) =>
    fetchAPI(`/profiles/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  getAll: () => fetchAPI('/profiles'),
}

export const tasksAPI = {
  getAll: (date?: string) => {
    const params = date ? `?date=${date}` : ''
    return fetchAPI(`/tasks${params}`)
  },
  getById: (taskId: string) => fetchAPI(`/tasks?taskId=${taskId}`),
  create: (task: any) =>
    fetchAPI('/tasks', {
      method: 'POST',
      body: JSON.stringify(task),
    }),
  update: (id: string, data: any) =>
    fetchAPI(`/tasks?id=${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
  delete: (id: string) =>
    fetchAPI(`/tasks?id=${id}`, {
      method: 'DELETE',
    }),
}

export const friendsAPI = {
  getFriends: () => fetchAPI('/friends'),
  getPending: () => fetchAPI('/friends?type=pending'),
  sendRequest: (addresseeEmail: string) =>
    fetchAPI('/friends?action=request', {
      method: 'POST',
      body: JSON.stringify({ addresseeEmail }),
    }),
  acceptRequest: (requestId: string) =>
    fetchAPI('/friends?action=accept', {
      method: 'POST',
      body: JSON.stringify({ requestId }),
    }),
  removeFriend: (friendshipId: string) =>
    fetchAPI('/friends?action=remove', {
      method: 'POST',
      body: JSON.stringify({ friendshipId }),
    }),
}

export const notificationsAPI = {
  getAll: () => fetchAPI('/notifications'),
  create: (data: { type?: string; title: string; body?: string }) =>
    fetchAPI('/notifications', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  markRead: (id: string) =>
    fetchAPI(`/notifications?id=${id}`, {
      method: 'PATCH',
    }),
  markAllRead: () =>
    fetchAPI('/notifications?action=markAllRead', {
      method: 'PATCH',
    }),
}

export const analyticsAPI = {
  getWeekly: () => fetchAPI('/analytics?type=weekly'),
  getMonthly: () => fetchAPI('/analytics?type=monthly'),
  getStreak: () => fetchAPI('/analytics?type=streak'),
  logDaily: (data: { total_tasks: number; done_tasks: number; missed_tasks: number; pct: number }) =>
    fetchAPI('/analytics', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
}

export const pomodoroAPI = {
  getAll: () => fetchAPI('/pomodoro'),
  create: (data: { taskId?: string; duration?: number; completed?: boolean; endedAt?: Date }) =>
    fetchAPI('/pomodoro', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  update: (id: string, data: any) =>
    fetchAPI(`/pomodoro?id=${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),
}