import { useEffect, useCallback } from 'react'
import { useAuthStore } from '../store/useStore'
import { authService } from '../services/auth'
import { profilesService } from '../services/profiles'
import { localDB } from '../utils/localDB'
import { isConfigured } from '../services/supabase'
import toast from 'react-hot-toast'

export function useAuth() {
  const { user, profile, setUser, setProfile, setSession, setLoading, logout } = useAuthStore()

  // Load session on mount
  useEffect(() => {
    const init = async () => {
      try {
        if (isConfigured) {
          setLoading(true)
          const session = await authService.getSession()
          if (session?.user) {
            setUser(session.user)
            setSession(session)
            const prof = await profilesService.get(session.user.id)
            setProfile(prof)
          }
          const { data: { subscription } } = authService.onAuthStateChange(async (event, session) => {
            if (event === 'SIGNED_IN' && session?.user) {
              setUser(session.user)
              setSession(session)
              const prof = await profilesService.get(session.user.id)
              setProfile(prof)
            } else if (event === 'SIGNED_OUT') {
              logout()
            }
          })
          setLoading(false)
          return () => subscription.unsubscribe()
        } else {
          // Offline mode — instant, no spinner needed
          const savedUser = localDB.auth.getSession()
          if (savedUser) {
            setUser(savedUser)
            setProfile(savedUser)
          }
          setLoading(false)
        }
      } catch (err) {
        console.error('Auth init error:', err)
        setLoading(false)
      }
    }
    init()
  }, [])

  const signIn = useCallback(async ({ email, password }) => {
    try {
      if (isConfigured) {
        const { user: u, session } = await authService.signIn({ email, password })
        setUser(u); setSession(session)
        const prof = await profilesService.get(u.id)
        setProfile(prof)
      } else {
        const u = localDB.auth.signIn(email, password)
        setUser(u); setProfile(u)
      }
      toast.success('Welcome back! 👋')
      return true
    } catch (err) {
      toast.error(err.message || 'Sign in failed')
      return false
    }
  }, [])

  const signUp = useCallback(async ({ email, password, fname, lname }) => {
    try {
      // Basic password validation
      if (password.length < 6) {
        toast.error('Password must be at least 6 characters')
        return false
      }
      if (isConfigured) {
        await authService.signUp({ email, password, fname, lname })
        toast.success('Account created! Check your email to verify.')
      } else {
        const u = localDB.auth.signUp({ email, password, fname, lname, occupation: 'Student', color: '#6c63ff' })
        setUser(u); setProfile(u)
        toast.success('Account created! Welcome to FOCUSwin 🚀')
      }
      return true
    } catch (err) {
      toast.error(err.message || 'Sign up failed')
      return false
    }
  }, [])

  const signOut = useCallback(async () => {
    try {
      if (isConfigured) await authService.signOut()
      else localDB.auth.signOut()
      logout()
      toast.success('Signed out successfully')
    } catch (err) {
      toast.error('Sign out failed')
    }
  }, [])

  const updateProfile = useCallback(async (updates) => {
    if (!user) return
    try {
      const updated = isConfigured
        ? await profilesService.update(user.id, updates)
        : localDB.profiles.update(user.id, updates)
      setProfile(updated)
      toast.success('Profile updated!')
      return updated
    } catch (err) {
      toast.error(err.message || 'Update failed')
    }
  }, [user])

  const initials = profile
    ? ((profile.fname?.[0] || '') + (profile.lname?.[0] || '')).toUpperCase()
    : '?'

  return { user, profile, signIn, signUp, signOut, updateProfile, initials, isConfigured }
}
