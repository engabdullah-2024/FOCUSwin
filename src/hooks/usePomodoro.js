import { useEffect, useRef, useCallback } from 'react'
import { usePomodoroStore } from '../store/useStore'
import { notificationsService } from '../services/notifications'
import toast from 'react-hot-toast'

export function usePomodoro() {
  const store = usePomodoroStore()
  const intervalRef = useRef(null)

  const start = useCallback(() => {
    store.setRunning(true)
    notificationsService.requestBrowserPermission()
  }, [])

  const pause = useCallback(() => {
    store.setRunning(false)
  }, [])

  const reset = useCallback(() => {
    store.reset()
  }, [])

  // Timer tick
  useEffect(() => {
    if (store.isRunning) {
      intervalRef.current = setInterval(() => {
        if (store.secondsLeft <= 1) {
          clearInterval(intervalRef.current)
          store.complete()
          onComplete(store.mode)
        } else {
          store.tick()
        }
      }, 1000)
    } else {
      clearInterval(intervalRef.current)
    }
    return () => clearInterval(intervalRef.current)
  }, [store.isRunning, store.secondsLeft, store.mode])

  function onComplete(mode) {
    if (mode === 'focus') {
      notificationsService.showBrowserNotif('FOCUSwin 🎉', 'Focus session complete! Take a break.')
      toast.success('🎉 Focus session complete! Take a break.', { duration: 5000 })
    } else {
      notificationsService.showBrowserNotif('FOCUSwin ⚡', 'Break over! Ready to focus?')
      toast('⚡ Break over! Ready to focus?', { duration: 5000 })
    }
  }

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0')
    const s = (secs % 60).toString().padStart(2, '0')
    return `${m}:${s}`
  }

  const progress = () => {
    const { mode, secondsLeft, settings } = store
    const total = (mode === 'focus' ? settings.focus : mode === 'short' ? settings.short : settings.long) * 60
    return ((total - secondsLeft) / total) * 100
  }

  return {
    ...store,
    start,
    pause,
    reset,
    formatted: formatTime(store.secondsLeft),
    progressPct: progress(),
  }
}
