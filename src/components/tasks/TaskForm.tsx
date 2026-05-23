'use client'

import { useState, useEffect } from 'react'
import { Task } from '@/types'

interface TaskFormProps {
  open: boolean
  onClose: () => void
  onSave: (data: any) => void
  initialData?: Task | null
  selectedDate: string
}

const PRIORITIES = ['low', 'medium', 'high']
const CATEGORIES = ['Personal', 'Study', 'Work', 'Prayer', 'Exercise', 'Health', 'Social', 'Other']
const REPEAT = ['none', 'daily', 'weekly', 'weekdays']

export default function TaskForm({ open, onClose, onSave, initialData, selectedDate }: TaskFormProps) {
  const [form, setForm] = useState({
    name: '',
    startTime: '',
    endTime: '',
    priority: 'medium',
    category: 'Personal',
    repeatType: 'none',
    notes: '',
  })

  useEffect(() => {
    if (initialData) {
      setForm({
        name: initialData.name,
        startTime: initialData.startTime || '',
        endTime: initialData.endTime || '',
        priority: initialData.priority,
        category: initialData.category,
        repeatType: initialData.repeatType,
        notes: initialData.notes || '',
      })
    } else {
      setForm({
        name: '',
        startTime: '',
        endTime: '',
        priority: 'medium',
        category: 'Personal',
        repeatType: 'none',
        notes: '',
      })
    }
  }, [initialData, open])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim()) return
    onSave({
      ...form,
      taskDate: selectedDate,
    })
    onClose()
  }

  if (!open) return null

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-title">{initialData ? 'Edit Task' : 'Add New Task'}</div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Task Name *</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="What do you need to do?"
              autoFocus
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Start Time</label>
              <input
                type="time"
                value={form.startTime}
                onChange={(e) => setForm({ ...form, startTime: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>End Time</label>
              <input
                type="time"
                value={form.endTime}
                onChange={(e) => setForm({ ...form, endTime: e.target.value })}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Priority</label>
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p.charAt(0).toUpperCase() + p.slice(1)}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Repeat</label>
            <select
              value={form.repeatType}
              onChange={(e) => setForm({ ...form, repeatType: e.target.value })}
            >
              {REPEAT.map((r) => (
                <option key={r} value={r}>
                  {r === 'none' ? 'No Repeat' : r.charAt(0).toUpperCase() + r.slice(1)}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Additional details..."
            />
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm">
              {initialData ? 'Update Task' : 'Add Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}