import { useState, useEffect } from 'react'
import { useTasksStore, useAuthStore } from '../store/useStore'
import { useTasks } from '../hooks/useTasks'
import TaskItem from '../components/tasks/TaskItem'
import TaskForm from '../components/tasks/TaskForm'
import {
  format, startOfMonth, endOfMonth, eachDayOfInterval,
  getDay, isToday, isSameDay, parseISO, addMonths, subMonths,
} from 'date-fns'
import { localDB } from '../utils/localDB'

export default function PlannerPage() {
  const { user } = useAuthStore()
  const { tasks, setSelectedDate, selectedDate, cycleStatus, deleteTask, createTask } = useTasks()
  const [calMonth, setCalMonth] = useState(new Date())
  const [picked, setPicked]     = useState(new Date())
  const [allTasks, setAllTasks] = useState([])
  const [showForm, setShowForm] = useState(false)

  // Load all tasks for the month to show dots on calendar
  useEffect(() => {
    if (!user) return
    setAllTasks(localDB.tasks.getAll(user.id))
  }, [user, tasks])

  const handlePickDay = (day) => {
    setPicked(day)
    setSelectedDate(format(day, 'yyyy-MM-dd'))
  }

  const dayTasks = allTasks.filter(t => {
    try { return isSameDay(parseISO(t.task_date), picked) } catch { return false }
  }).sort((a, b) => (a.start_time || '').localeCompare(b.start_time || ''))

  const hasTasks = (day) => allTasks.some(t => {
    try { return isSameDay(parseISO(t.task_date), day) } catch { return false }
  })

  const monthStart = startOfMonth(calMonth)
  const monthEnd   = endOfMonth(calMonth)
  const calDays    = eachDayOfInterval({ start: monthStart, end: monthEnd })
  const startPad   = getDay(monthStart) // 0=Sun

  const WEEK_DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

  return (
    <div className="page-content fade-in">
      <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, marginBottom: 22 }}>Planner</div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Calendar */}
        <div className="card">
          <div className="section-title">
            {format(calMonth, 'MMMM yyyy')}
            <div style={{ display: 'flex', gap: 6 }}>
              <button className="btn btn-secondary btn-xs" onClick={() => setCalMonth(m => subMonths(m, 1))}>‹</button>
              <button className="btn btn-secondary btn-xs" onClick={() => setCalMonth(new Date())}>Today</button>
              <button className="btn btn-secondary btn-xs" onClick={() => setCalMonth(m => addMonths(m, 1))}>›</button>
            </div>
          </div>

          {/* Week headers */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 3, marginBottom: 4 }}>
            {WEEK_DAYS.map(d => (
              <div key={d} style={{ textAlign: 'center', fontSize: 11, fontWeight: 700, color: 'var(--text3)', padding: '4px 0', letterSpacing: '0.5px' }}>{d}</div>
            ))}
          </div>

          {/* Days grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 3 }}>
            {/* Padding cells */}
            {Array.from({ length: startPad }).map((_, i) => <div key={`pad-${i}`} />)}

            {calDays.map(day => {
              const isSelected = isSameDay(day, picked)
              const today      = isToday(day)
              const dotted     = hasTasks(day)
              return (
                <div
                  key={day.toISOString()}
                  onClick={() => handlePickDay(day)}
                  style={{
                    aspectRatio: '1', borderRadius: 8, display: 'flex', flexDirection: 'column',
                    alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
                    fontSize: 13, fontWeight: today || isSelected ? 700 : 400,
                    position: 'relative', transition: 'all 0.15s',
                    background: isSelected
                      ? 'var(--accent)'
                      : today
                        ? 'rgba(108,99,255,0.2)'
                        : 'transparent',
                    color: isSelected ? '#fff' : today ? 'var(--accent2)' : 'var(--text)',
                  }}
                  onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = 'var(--bg3)' }}
                  onMouseLeave={e => { if (!isSelected && !today) e.currentTarget.style.background = 'transparent'; else if (today && !isSelected) e.currentTarget.style.background = 'rgba(108,99,255,0.2)' }}
                >
                  {format(day, 'd')}
                  {dotted && (
                    <div style={{
                      position: 'absolute', bottom: 3, left: '50%', transform: 'translateX(-50%)',
                      width: 4, height: 4, borderRadius: '50%',
                      background: isSelected ? 'rgba(255,255,255,0.7)' : 'var(--green)',
                    }} />
                  )}
                </div>
              )
            })}
          </div>

          {/* Legend */}
          <div style={{ marginTop: 14, display: 'flex', gap: 14, fontSize: 12, color: 'var(--text3)' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--green)', display: 'inline-block' }} /> Has tasks
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              <span style={{ width: 14, height: 14, borderRadius: 4, background: 'rgba(108,99,255,0.2)', display: 'inline-block' }} /> Today
            </span>
          </div>
        </div>

        {/* Day tasks */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 17 }}>
              {format(picked, 'EEEE, MMMM d')}
            </div>
            <button className="btn btn-primary btn-sm" onClick={() => setShowForm(true)}>+ Add Task</button>
          </div>

          {dayTasks.length === 0 ? (
            <div className="empty-state card">
              <div className="empty-icon">📅</div>
              <p>No tasks for this day</p>
              <button className="btn btn-primary btn-sm" style={{ marginTop: 12 }} onClick={() => setShowForm(true)}>Add a Task</button>
            </div>
          ) : (
            <div>
              {/* Timeline view */}
              {dayTasks.map(t => (
                <div key={t.id} style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
                  <div style={{ minWidth: 48, fontSize: 11, color: 'var(--text3)', fontWeight: 600, paddingTop: 14, textAlign: 'right', letterSpacing: '0.3px' }}>
                    {t.start_time || '—'}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0 }}>
                    <div style={{ width: 2, height: 12, background: 'var(--border)', borderRadius: 2 }} />
                    <div style={{
                      width: 10, height: 10, borderRadius: '50%', flexShrink: 0,
                      background: t.status === 'done' ? 'var(--green)' : t.status === 'missed' ? 'var(--red)' : 'var(--accent)',
                    }} />
                    <div style={{ flex: 1, width: 2, background: 'var(--border)', borderRadius: 2, minHeight: 30 }} />
                  </div>
                  <div style={{ flex: 1, paddingBottom: 4 }}>
                    <TaskItem
                      task={t}
                      onCycle={cycleStatus}
                      onDelete={deleteTask}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <TaskForm
        open={showForm}
        onClose={() => setShowForm(false)}
        onSave={async (data) => { await createTask(data); setAllTasks(localDB.tasks.getAll(user.id)) }}
        selectedDate={format(picked, 'yyyy-MM-dd')}
      />
    </div>
  )
}
