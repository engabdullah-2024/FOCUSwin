'use client'

import { useEffect, useRef, useState } from 'react'
import { usePomodoroStore } from '@/store'
import { useSession } from 'next-auth/react'
import { pomodoroAPI } from '@/lib/api'

export default function PomodoroTimer() {
  const { data: session } = useSession()
  const {
    isRunning,
    mode,
    secondsLeft,
    sessions,
    settings,
    setRunning,
    setMode,
    tick,
    reset,
    complete,
  } = usePomodoroStore()

  const [mounted, setMounted] = useState(false)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        tick()
      }, 1000)
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current)
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [isRunning, tick])

  useEffect(() => {
    if (secondsLeft === 0 && isRunning) {
      handleComplete()
    }
  }, [secondsLeft, isRunning])

  const handleComplete = async () => {
    complete()
    if (session?.user?.id) {
      try {
        await pomodoroAPI.create({
          duration: mode === 'focus' ? settings.focus : mode === 'short' ? settings.short : settings.long,
          completed: true,
          endedAt: new Date(),
        })
      } catch (err) {
        console.error('Failed to log pomodoro:', err)
      }
    }
  }

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60)
    const s = secs % 60
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
  }

  const modeColors: Record<string, string> = {
    focus: 'var(--accent)',
    short: 'var(--green)',
    long: 'var(--blue)',
  }

  if (!mounted) return null

  return (
    <div className="card" style={{ textAlign: 'center', padding: 32 }}>
      <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 24 }}>
        {(['focus', 'short', 'long'] as const).map((m) => (
          <button
            key={m}
            className={`chip ${mode === m ? 'active' : ''}`}
            onClick={() => setMode(m)}
          >
            {m === 'focus' ? 'Focus' : m === 'short' ? 'Short' : 'Long'} {m === 'focus' ? '25' : m === 'short' ? '5' : '15'}
          </button>
        ))}
      </div>

      <div
        style={{
          fontSize: 72,
          fontFamily: 'var(--font-display)',
          fontWeight: 700,
          color: modeColors[mode],
          lineHeight: 1,
          marginBottom: 8,
        }}
      >
        {formatTime(secondsLeft)}
      </div>

      <div style={{ fontSize: 14, color: 'var(--text2)', marginBottom: 24 }}>
        {isRunning ? 'Focus time...' : mode === 'focus' ? 'Ready to focus' : 'Take a break'}
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', gap: 12 }}>
        <button
          className={`btn ${isRunning ? 'btn-danger' : 'btn-primary'}`}
          onClick={() => setRunning(!isRunning)}
        >
          {isRunning ? 'Pause' : 'Start'}
        </button>
        <button className="btn btn-secondary" onClick={reset}>
          Reset
        </button>
      </div>

      <div style={{ marginTop: 24, fontSize: 13, color: 'var(--text2)' }}>
        Sessions completed: <strong>{sessions}</strong>
      </div>
    </div>
  )
}