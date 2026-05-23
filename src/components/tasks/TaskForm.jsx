import { useState, useEffect } from 'react'
import Modal from '../ui/Modal'
import { format } from 'date-fns'

const EMPTY = { name:'', start_time:'', end_time:'', priority:'medium', category:'Study', repeat_type:'none', notes:'' }

export default function TaskForm({ open, onClose, onSave, initialData, selectedDate }) {
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    setForm(initialData ? { ...EMPTY, ...initialData } : EMPTY)
  }, [initialData, open])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSave = async () => {
    if (!form.name.trim()) return
    setSaving(true)
    await onSave(form)
    setSaving(false)
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={initialData ? 'Edit Task' : '+ Add New Task'}
      footer={
        <>
          <button className="btn btn-secondary btn-sm" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary btn-sm" onClick={handleSave} disabled={saving || !form.name.trim()}>
            {saving ? 'Saving…' : initialData ? 'Save Changes' : 'Add Task'}
          </button>
        </>
      }
    >
      <div className="form-group">
        <label>Task Name *</label>
        <input type="text" value={form.name} onChange={e => set('name', e.target.value)}
          placeholder="e.g. Study Mathematics" autoFocus />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Start Time</label>
          <input type="time" value={form.start_time} onChange={e => set('start_time', e.target.value)} />
        </div>
        <div className="form-group">
          <label>End Time</label>
          <input type="time" value={form.end_time} onChange={e => set('end_time', e.target.value)} />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label>Priority</label>
          <select value={form.priority} onChange={e => set('priority', e.target.value)}>
            <option value="high">🔴 High</option>
            <option value="medium">🟡 Medium</option>
            <option value="low">🟢 Low</option>
          </select>
        </div>
        <div className="form-group">
          <label>Category</label>
          <select value={form.category} onChange={e => set('category', e.target.value)}>
            {['Study','Work','Prayer','Exercise','Personal','Health','Reading','Other'].map(c => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-group">
        <label>Repeat</label>
        <select value={form.repeat_type} onChange={e => set('repeat_type', e.target.value)}>
          <option value="none">No repeat</option>
          <option value="daily">Every day</option>
          <option value="weekly">Every week</option>
          <option value="weekdays">Weekdays only</option>
        </select>
      </div>

      <div className="form-group">
        <label>Notes (optional)</label>
        <textarea value={form.notes || ''} onChange={e => set('notes', e.target.value)}
          placeholder="Any extra details…" style={{ minHeight:60 }} />
      </div>

      {selectedDate && (
        <div style={{ fontSize:13, color:'var(--text3)', marginTop:4 }}>
          📅 Scheduled for: <strong style={{ color:'var(--text2)' }}>{format(new Date(selectedDate), 'EEEE, MMMM d yyyy')}</strong>
        </div>
      )}
    </Modal>
  )
}
