import { supabase, isConfigured } from './supabase'
import { localDB } from '../utils/localDB'

export const friendsService = {
  async getFriends(userId) {
    if (!isConfigured) return localDB.friends.get(userId)
    const { data, error } = await supabase
      .from('friendships')
      .select(`
        id, status, created_at,
        requester_profile:requester(id, fname, lname, occupation, color, online_at, university),
        addressee_profile:addressee(id, fname, lname, occupation, color, online_at, university)
      `)
      .or(`requester.eq.${userId},addressee.eq.${userId}`)
      .eq('status', 'accepted')
    if (error) throw error
    return data.map(f => {
      const friend = f.requester_profile.id === userId
        ? f.addressee_profile
        : f.requester_profile
      return { ...friend, friendshipId: f.id }
    })
  },

  async getPendingRequests(userId) {
    if (!isConfigured) return []
    const { data, error } = await supabase
      .from('friendships')
      .select(`
        id, created_at,
        requester_profile:requester(id, fname, lname, occupation, color)
      `)
      .eq('addressee', userId)
      .eq('status', 'pending')
    if (error) throw error
    return data.map(f => ({ ...f.requester_profile, requestId: f.id }))
  },

  async sendRequest(requesterId, addresseeEmail) {
    if (!isConfigured) return localDB.friends.add(requesterId, addresseeEmail)
    // Find user by email (requires a custom RPC or edge function in prod)
    const { data: users, error: uErr } = await supabase
      .rpc('find_user_by_email', { target_email: addresseeEmail })
    if (uErr || !users?.length) throw new Error('User not found')
    const addresseeId = users[0].id
    const { data, error } = await supabase
      .from('friendships')
      .insert({ requester: requesterId, addressee: addresseeId })
      .select()
      .single()
    if (error) throw error
    return data
  },

  async acceptRequest(requestId) {
    if (!isConfigured) return
    const { error } = await supabase
      .from('friendships')
      .update({ status: 'accepted' })
      .eq('id', requestId)
    if (error) throw error
  },

  async removeFriend(friendshipId) {
    if (!isConfigured) return
    const { error } = await supabase
      .from('friendships')
      .delete()
      .eq('id', friendshipId)
    if (error) throw error
  },

  subscribeToRequests(userId, callback) {
    if (!isConfigured) return { unsubscribe: () => {} }
    return supabase
      .channel(`friends:${userId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'friendships',
        filter: `addressee=eq.${userId}`,
      }, callback)
      .subscribe()
  },
}
