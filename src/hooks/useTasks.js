import { useEffect, useCallback } from 'react'
import { useTasksStore, useAuthStore } from '../store/useStore'
import { tasksService } from '../services/tasks'
import { analyticsService } from '../services/analytics'
import { localDB } from '../utils/localDB'
import { isConfigured } from '../services/supabase'
import toast from 'react-hot-toast'
import { format } from 'date-fns'

export function useTasks() {
  const { user } = useAuthStore()
  const {
    tasks, selectedDate, filter,
    setTasks, setLoading, addTask,
    updateTask, removeTask, getFiltered, getStats, setSelectedDate, setFilter,
  } = useTasksStore()

  // Load tasks for selected date
  const loadTasks = useCallback(async () => {
    if (!user) return
    setLoading(true)
    try {
      const data = isConfigured
        ? await tasksService.getByDate(user.id, selectedDate)
        : localDB.tasks.getByDate(user.id, selectedDate)
      setTasks(data || [])
    } catch (err) {
      toast.error('Failed to load tasks')
    } finally {
      setLoading(false)
    }
  }, [user, selectedDate])

  useEffect(() => { loadTasks() }, [loadTasks])

  // Realtime subscription
  useEffect(() => {
    if (!user || !isConfigured) return
    const channel = tasksService.subscribeToUserTasks(user.id, (payload) => {
      const { eventType, new: newRecord, old } = payload
      if (eventType === 'INSERT') addTask(newRecord)
      else if (eventType === 'UPDATE') updateTask(newRecord.id, newRecord)
      else if (eventType === 'DELETE') removeTask(old.id)
    })
    return () => channel.unsubscribe?.()
  }, [user])

  // Save productivity log whenever tasks change
  useEffect(() => {
    if (!user || !tasks.length) return
    const stats = analyticsService.computeStats(tasks)
    analyticsService.logDailyProductivity(user.id, {
      total_tasks: stats.total,
      done_tasks: stats.done,
      missed_tasks: stats.missed,
      pct: stats.pct,
    }).catch(() => {})
  }, [tasks, user])

  const createTask = useCallback(async (taskData) => {
    if (!user) return
    const task = {
      user_id: user.id,
      task_date: selectedDate,
      ...taskData,
    }
    try {
      const created = isConfigured
        ? await tasksService.create(task)
        : localDB.tasks.create(task)
      if (!isConfigured) addTask(created)
      toast.success('Task added!')
      return created
    } catch (err) {
      toast.error(err.message || 'Failed to create task')
    }
  }, [user, selectedDate])

  const cycleStatus = useCallback(async (taskId) => {
    const task = tasks.find((t) => t.id === taskId)
    if (!task) return
    const cycle = { pending: 'done', done: 'missed', missed: 'pending' }
    const newStatus = cycle[task.status] || 'pending'
    try {
      if (isConfigured) await tasksService.update(taskId, { status: newStatus })
      else localDB.tasks.update(taskId, { status: newStatus })
      updateTask(taskId, { status: newStatus })
    } catch (err) {
      toast.error('Failed to update task')
    }
  }, [tasks])

  const deleteTask = useCallback(async (taskId) => {
    try {
      if (isConfigured) await tasksService.delete(taskId)
      else localDB.tasks.delete(taskId)
      removeTask(taskId)
      toast.success('Task deleted')
    } catch (err) {
      toast.error('Failed to delete task')
    }
  }, [])

  const editTask = useCallback(async (taskId, updates) => {
    try {
      if (isConfigured) await tasksService.update(taskId, updates)
      else localDB.tasks.update(taskId, updates)
      updateTask(taskId, updates)
      toast.success('Task updated!')
    } catch (err) {
      toast.error('Failed to update task')
    }
  }, [])

  return {
    tasks,
    filteredTasks: getFiltered(),
    stats: getStats(),
    selectedDate,
    filter,
    setSelectedDate,
    setFilter,
    createTask,
    cycleStatus,
    deleteTask,
    editTask,
    reload: loadTasks,
  }
}
