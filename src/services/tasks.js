import { supabase, isConfigured } from './supabase'
import { localDB } from '../utils/localDB'

export const tasksService = {
  async getByDate(userId, date) {
    if (!isConfigured) return localDB.tasks.getByDate(userId, date)
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('user_id', userId)
      .eq('task_date', date)
      .order('start_time', { ascending: true })
    if (error) throw error
    return data
  },

  async getAll(userId) {
    if (!isConfigured) return localDB.tasks.getAll(userId)
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('user_id', userId)
      .order('task_date', { ascending: false })
    if (error) throw error
    return data
  },

  async getFriendTasks(friendId) {
    if (!isConfigured) return localDB.tasks.getAll(friendId)
    const today = new Date().toISOString().split('T')[0]
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('user_id', friendId)
      .eq('task_date', today)
      .order('start_time', { ascending: true })
    if (error) throw error
    return data
  },

  async create(task) {
    if (!isConfigured) return localDB.tasks.create(task)
    const { data, error } = await supabase
      .from('tasks')
      .insert(task)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async update(id, updates) {
    if (!isConfigured) return localDB.tasks.update(id, updates)
    const { data, error } = await supabase
      .from('tasks')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async delete(id) {
    if (!isConfigured) return localDB.tasks.delete(id)
    const { error } = await supabase.from('tasks').delete().eq('id', id)
    if (error) throw error
  },

  async getWeeklyStats(userId) {
    if (!isConfigured) return localDB.tasks.getWeeklyStats(userId)
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
    const { data, error } = await supabase
      .from('tasks')
      .select('task_date, status')
      .eq('user_id', userId)
      .gte('task_date', sevenDaysAgo.toISOString().split('T')[0])
    if (error) throw error
    return data
  },

  subscribeToUserTasks(userId, callback) {
    if (!isConfigured) return { unsubscribe: () => {} }
    return supabase
      .channel(`tasks:${userId}`)
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'tasks',
        filter: `user_id=eq.${userId}`,
      }, callback)
      .subscribe()
  },
}
