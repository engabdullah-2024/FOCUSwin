import { useState } from 'react'

const STATUS_ICON = {
  done:    <svg width="12" height="12" viewBox="0 0 12 12"><polyline points="2,6 5,9 10,3" stroke="white" strokeWidth="2.5" fill="none" strokeLinecap="round"/></svg>,
  missed:  <svg width="12" height="12" viewBox="0 0 12 12"><line x1="3" y1="3" x2="9" y2="9" stroke="white" strokeWidth="2.5" strokeLinecap="round"/><line x1="9" y1="3" x2="3" y2="9" stroke="white" strokeWidth="2.5" strokeLinecap="round"/></svg>,
  pending: <svg width="12" height="12" viewBox="0 0 12 12"><circle cx="6" cy="6" r="3" fill="#f5b942"/></svg>,
}

const CHECK_STYLE = {
  done:    { background:'var(--green)', borderColor:'var(--green)' },
  missed:  { background:'var(--red)',   borderColor:'var(--red)' },
  pending: { background:'var(--yellow-bg)', borderColor:'var(--yellow)' },
}

export default function TaskItem({ task, onCycle, onDelete, onEdit, readonly }) {
  const [hovered, setHovered] = useState(false)

  return (
    <div
      className="card-hover"
      style={{
        display:'flex', alignItems:'center', gap:11, padding:'11px 13px',
        background:'var(--bg3)', borderRadius:'var(--radius-sm)', marginBottom:7,
        border:'1px solid transparent', transition:'all 0.2s',
        animation:'fadeIn 0.25s ease both',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Status toggle */}
      {!readonly && (
        <button
          onClick={() => onCycle(task.id)}
          title="Click to cycle: pending → done → missed"
          style={{
            width:22, height:22, borderRadius:6, flexShrink:0,
            display:'flex', alignItems:'center', justifyContent:'center',
            border:'2px solid', cursor:'pointer', transition:'all 0.2s',
            ...CHECK_STYLE[task.status],
          }}
        >
          {STATUS_ICON[task.status]}
        </button>
      )}

      {/* Info */}
      <div style={{ flex:1, minWidth:0 }}>
        <div style={{
          fontWeight:500, fontSize:14,
          textDecoration: task.status==='done' ? 'line-through' : 'none',
          color: task.status==='done' ? 'var(--text3)' : 'var(--text)',
          overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap',
        }}>{task.name}</div>
        <div style={{ fontSize:12, color:'var(--text3)', marginTop:2 }}>
          ⏰ {task.start_time} – {task.end_time}
          {task.category && ` · 📂 ${task.category}`}
          {task.repeat_type && task.repeat_type !== 'none' && ` · 🔄 ${task.repeat_type}`}
        </div>
      </div>

      {/* Badges */}
      <span className={`badge badge-${task.priority === 'high' ? 'high' : task.priority === 'medium' ? 'medium' : 'low'}`}>
        {task.priority}
      </span>
      <span className={`badge badge-${task.status}`}>{task.status}</span>

      {/* Actions */}
      {!readonly && hovered && (
        <div style={{ display:'flex', gap:4, animation:'fadeIn 0.15s ease' }}>
          {onEdit && (
            <button className="btn-icon" style={{ fontSize:14 }} onClick={() => onEdit(task)} title="Edit">✏️</button>
          )}
          <button className="btn-icon" style={{ fontSize:14, color:'var(--red)' }} onClick={() => onDelete(task.id)} title="Delete">✕</button>
        </div>
      )}
    </div>
  )
}
