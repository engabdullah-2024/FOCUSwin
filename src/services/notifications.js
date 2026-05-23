import { supabase, isConfigured } from './supabase'
import { localDB } from '../utils/localDB'

export const notificationsService = {
  async getAll(userId) {
    if (!isConfigured) return localDB.notifications.get(userId)
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(50)
    if (error) throw error
    return data
  },

  async markRead(id) {
    if (!isConfigured) return
    const { error } = await supabase
      .from('notifications')
      .update({ read: true })
      .eq('id', id)
    if (error) throw error
  },

  async markAllRead(userId) {
    if (!isConfigured) return localDB.notifications.markAllRead(userId)
    const { error } = await supabase
      .from('notifications')
      .update({ read: true })
      .eq('user_id', userId)
    if (error) throw error
  },

  async create(notification) {
    if (!isConfigured) return localDB.notifications.create(notification)
    const { data, error } = await supabase
      .from('notifications')
      .insert(notification)
      .select()
      .single()
    if (error) throw error
    return data
  },

  subscribeToNotifications(userId, callback) {
    if (!isConfigured) return { unsubscribe: () => {} }
    return supabase
      .channel(`notifs:${userId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'notifications',
        filter: `user_id=eq.${userId}`,
      }, callback)
      .subscribe()
  },

  // Browser push notification
  async requestBrowserPermission() {
    if (!('Notification' in window)) return false
    const perm = await Notification.requestPermission()
    return perm === 'granted'
  },

  showBrowserNotif(title, body, icon = '/favicon.ico') {
    if (Notification.permission === 'granted') {
      new Notification(title, { body, icon })
    }
  },
}
