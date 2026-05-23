import { supabase, isConfigured } from './supabase'
import { localDB } from '../utils/localDB'

export const profilesService = {
  async get(userId) {
    if (!isConfigured) return localDB.profiles.get(userId)
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()
    if (error) throw error
    return data
  },

  async getAll() {
    if (!isConfigured) return localDB.profiles.getAll()
    const { data, error } = await supabase
      .from('profiles')
      .select('id, fname, lname, occupation, university, color, online_at, avatar_url')
      .order('fname')
    if (error) throw error
    return data
  },

  async update(userId, updates) {
    if (!isConfigured) return localDB.profiles.update(userId, updates)
    const { data, error } = await supabase
      .from('profiles')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', userId)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async updateOnlineStatus(userId) {
    if (!isConfigured) return
    await supabase
      .from('profiles')
      .update({ online_at: new Date().toISOString() })
      .eq('id', userId)
  },

  async searchByEmail(email) {
    if (!isConfigured) return localDB.profiles.searchByEmail(email)
    // Search users by email - requires a custom function or auth.users lookup
    const { data, error } = await supabase
      .rpc('find_user_by_email', { target_email: email })
    if (error) throw error
    return data || []
  },

  async createAdmin(userData) {
    if (!isConfigured) return localDB.profiles.create(userData)
    // Admin-created users (no email verification needed for demo)
    const { data: authData, error: authError } = await supabase.auth.admin?.createUser({
      email: userData.email,
      password: userData.password,
      email_confirm: true,
      user_metadata: { fname: userData.fname, lname: userData.lname },
    })
    if (authError) {
      // Fallback: create profile directly in local
      return localDB.profiles.create(userData)
    }
    if (authData?.user) {
      await this.update(authData.user.id, {
        fname: userData.fname,
        lname: userData.lname,
        phone: userData.phone,
        address: userData.address,
        occupation: userData.occupation,
        university: userData.university,
        university_id: userData.university_id,
        color: userData.color,
        wake_time: userData.wake_time,
        sleep_time: userData.sleep_time,
        work_days: userData.work_days,
        thu_classes: userData.thu_classes,
        fri_classes: userData.fri_classes,
        main_goal: userData.main_goal,
        daily_goal: userData.daily_goal,
        weekly_target: userData.weekly_target,
      })
    }
    return authData?.user
  },
}
