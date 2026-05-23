import { supabase, isConfigured } from './supabase'
import { localDB } from '../utils/localDB'
import { format, subDays, eachDayOfInterval } from 'date-fns'

export const analyticsService = {
  async logDailyProductivity(userId, stats) {
    if (!isConfigured) return localDB.analytics.log(userId, stats)
    const { error } = await supabase
      .from('productivity_logs')
      .upsert({
        user_id: userId,
        log_date: format(new Date(), 'yyyy-MM-dd'),
        ...stats,
      }, { onConflict: 'user_id,log_date' })
    if (error) throw error
  },

  async getWeeklyData(userId) {
    if (!isConfigured) return localDB.analytics.getWeekly(userId)
    const days = eachDayOfInterval({ start: subDays(new Date(), 6), end: new Date() })
    const { data, error } = await supabase
      .from('productivity_logs')
      .select('log_date, pct, done_tasks, missed_tasks, total_tasks')
      .eq('user_id', userId)
      .gte('log_date', format(days[0], 'yyyy-MM-dd'))
      .order('log_date')
    if (error) throw error

    // Fill missing days with 0
    return days.map(day => {
      const dateStr = format(day, 'yyyy-MM-dd')
      const existing = data?.find(d => d.log_date === dateStr)
      return existing || { log_date: dateStr, pct: 0, done_tasks: 0, missed_tasks: 0, total_tasks: 0 }
    })
  },

  async getMonthlyData(userId) {
    if (!isConfigured) return localDB.analytics.getMonthly(userId)
    const thirtyDaysAgo = format(subDays(new Date(), 30), 'yyyy-MM-dd')
    const { data, error } = await supabase
      .from('productivity_logs')
      .select('log_date, pct, done_tasks')
      .eq('user_id', userId)
      .gte('log_date', thirtyDaysAgo)
      .order('log_date')
    if (error) throw error
    return data || []
  },

  async getCurrentStreak(userId) {
    if (!isConfigured) return localDB.analytics.getStreak(userId)
    const { data, error } = await supabase
      .from('productivity_logs')
      .select('log_date, pct')
      .eq('user_id', userId)
      .order('log_date', { ascending: false })
      .limit(30)
    if (error) throw error

    let streak = 0
    const today = new Date()
    for (let i = 0; i < (data?.length || 0); i++) {
      const expected = format(subDays(today, i), 'yyyy-MM-dd')
      const log = data.find(d => d.log_date === expected)
      if (log && log.pct >= 50) streak++
      else break
    }
    return streak
  },

  async getLeaderboard(userIds) {
    if (!isConfigured) return []
    const today = format(new Date(), 'yyyy-MM-dd')
    const { data, error } = await supabase
      .from('productivity_logs')
      .select('user_id, pct, done_tasks')
      .in('user_id', userIds)
      .eq('log_date', today)
      .order('pct', { ascending: false })
    if (error) throw error
    return data || []
  },

  computeStats(tasks) {
    const total = tasks.length
    const done = tasks.filter(t => t.status === 'done').length
    const missed = tasks.filter(t => t.status === 'missed').length
    const pending = tasks.filter(t => t.status === 'pending').length
    const pct = total > 0 ? Math.round((done / total) * 100) : 0
    return { total, done, missed, pending, pct }
  },
}
