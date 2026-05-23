'use client'

import { Task } from '@/types'

interface TaskItemProps {
  task: Task
  onCycle: (id: string) => void
  onDelete: (id: string) => void
  onEdit: (task: Task) => void
}

export default function TaskItem({ task, onCycle, onDelete, onEdit }: TaskItemProps) {
  const priorityColors: Record<string, string> = {
    high: 'var(--red)',
    medium: 'var(--yellow)',
    low: 'var(--green)',
  }

  const statusIcons: Record<string, string> = {
    pending: '⏳',
    done: '✓',
    missed: '✕',
  }

  return (
    <div
      className="card card-hover fade-in"
      style={{
        padding: '14px 16px',
        marginBottom: 10,
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        cursor: 'pointer',
      }}
      onClick={() => onEdit(task)}
    >
      <div
        onClick={(e) => {
          e.stopPropagation()
          onCycle(task.id)
        }}
        style={{
          width: 28,
          height: 28,
          borderRadius: '50%',
          border: `2px solid ${task.status === 'done' ? 'var(--green)' : task.status === 'missed' ? 'var(--red)' : 'var(--border2)'}`,
          background: task.status === 'done' ? 'var(--green)' : task.status === 'missed' ? 'var(--red)' : 'transparent',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: task.status !== 'pending' ? '#fff' : 'var(--text3)',
          fontSize: 12,
          fontWeight: 700,
          cursor: 'pointer',
          flexShrink: 0,
          transition: 'all 0.15s',
        }}
      >
        {statusIcons[task.status]}
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontWeight: 600,
            fontSize: 14,
            color: task.status === 'missed' ? 'var(--text3)' : 'var(--text)',
            textDecoration: task.status === 'done' ? 'line-through' : 'none',
            opacity: task.status === 'done' ? 0.6 : 1,
          }}
        >
          {task.name}
        </div>
        <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 2 }}>
          {task.startTime && task.endTime
            ? `${task.startTime} – ${task.endTime}`
            : task.startTime || task.category}
        </div>
      </div>

      <div
        style={{
          padding: '2px 8px',
          borderRadius: 4,
          fontSize: 10,
          fontWeight: 700,
          textTransform: 'uppercase',
          background: `color-mix(in srgb, ${priorityColors[task.priority]} 15%, transparent)`,
          color: priorityColors[task.priority],
          flexShrink: 0,
        }}
      >
        {task.priority}
      </div>

      <button
        className="btn btn-ghost btn-icon"
        onClick={(e) => {
          e.stopPropagation()
          onDelete(task.id)
        }}
        style={{ color: 'var(--text3)', flexShrink: 0 }}
      >
        🗑
      </button>
    </div>
  )
}