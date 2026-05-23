import { useState } from 'react'
import { useTasks } from '../hooks/useTasks'
import TaskItem from '../components/tasks/TaskItem'
import TaskForm from '../components/tasks/TaskForm'
import { TaskSkeleton } from '../components/ui/Skeleton'
import { format } from 'date-fns'

const FILTERS = ['all','pending','done','missed']

export default function TasksPage() {
  const { filteredTasks, stats, filter, setFilter, createTask, cycleStatus, deleteTask, editTask, selectedDate, isLoading } = useTasks()
  const [showForm, setShowForm] = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(null)

  const handleSave = async (data) => {
    if (editTarget) await editTask(editTarget.id, data)
    else await createTask(data)
    setEditTarget(null)
  }

  const handleEdit = (task) => { setEditTarget(task); setShowForm(true) }

  const handleDelete = async (id) => {
    await deleteTask(id)
    setConfirmDelete(null)
  }

  return (
    <div className="page-content fade-in">
      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:22, flexWrap:'wrap', gap:10 }}>
        <div>
          <div style={{ fontFamily:'var(--font-display)', fontSize:22 }}>Daily Tasks</div>
          <div style={{ fontSize:13, color:'var(--text2)', marginTop:2 }}>
            {format(new Date(selectedDate), 'EEEE, MMMM d yyyy')}
          </div>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => { setEditTarget(null); setShowForm(true) }}>
          + Add Task
        </button>
      </div>

      {/* Quick stats */}
      <div style={{ display:'flex', gap:10, marginBottom:18, flexWrap:'wrap' }}>
        {[
          { label:'Total', v:stats.total, c:'var(--accent2)' },
          { label:'Done ✓', v:stats.done, c:'var(--green)' },
          { label:'Pending ⏳', v:stats.pending, c:'var(--yellow)' },
          { label:'Missed ✕', v:stats.missed, c:'var(--red)' },
          { label:'Rate', v:stats.pct+'%', c: stats.pct>=80?'var(--green)':stats.pct>=50?'var(--yellow)':'var(--red)' },
        ].map(s => (
          <div key={s.label} style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:'var(--radius-sm)', padding:'8px 14px', display:'flex', gap:8, alignItems:'center' }}>
            <span style={{ fontSize:11, color:'var(--text3)', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.5px' }}>{s.label}</span>
            <span style={{ fontWeight:700, fontSize:16, color:s.c }}>{s.v}</span>
          </div>
        ))}
      </div>

      {/* Progress bar */}
      <div style={{ marginBottom:18 }}>
        <div style={{ display:'flex', justifyContent:'space-between', fontSize:13, color:'var(--text2)', marginBottom:6 }}>
          <span>Today's progress</span><span style={{ fontWeight:600 }}>{stats.pct}%</span>
        </div>
        <div className="progress-wrap" style={{ height:10 }}>
          <div className="progress-bar" style={{
            width:`${stats.pct}%`,
            background: stats.pct>=80?'var(--green)':stats.pct>=50?'var(--accent)':'var(--yellow)',
          }} />
        </div>
      </div>

      {/* Filter chips */}
      <div className="chip-row">
        {FILTERS.map(f => (
          <div key={f} className={`chip ${filter===f?'active':''}`} onClick={() => setFilter(f)}>
            {f.charAt(0).toUpperCase()+f.slice(1)}
            {f==='done'&&stats.done>0&&<span style={{ marginLeft:5, background:'var(--green-bg)', color:'var(--green)', padding:'1px 5px', borderRadius:8, fontSize:10, fontWeight:700 }}>{stats.done}</span>}
            {f==='missed'&&stats.missed>0&&<span style={{ marginLeft:5, background:'var(--red-bg)', color:'var(--red)', padding:'1px 5px', borderRadius:8, fontSize:10, fontWeight:700 }}>{stats.missed}</span>}
          </div>
        ))}
        <div style={{ marginLeft:'auto', fontSize:13, color:'var(--text3)', display:'flex', alignItems:'center' }}>
          ⌨️ <span style={{ marginLeft:4 }}>Alt+T to focus</span>
        </div>
      </div>

      {/* Tasks list */}
      {isLoading
        ? Array.from({length:5}).map((_,i) => <TaskSkeleton key={i} />)
        : filteredTasks.length === 0
          ? (
            <div className="empty-state">
              <div className="empty-icon">{filter==='done'?'✅':filter==='missed'?'❌':filter==='pending'?'⏳':'📋'}</div>
              <p>{filter==='all' ? 'No tasks yet — add your first task above!' : `No ${filter} tasks`}</p>
              {filter==='all' && <button className="btn btn-primary btn-sm" style={{ marginTop:14 }} onClick={() => setShowForm(true)}>Add First Task</button>}
            </div>
          )
          : filteredTasks
              .slice().sort((a,b) => (a.start_time||'').localeCompare(b.start_time||''))
              .map(task => (
                <TaskItem
                  key={task.id}
                  task={task}
                  onCycle={cycleStatus}
                  onDelete={(id) => setConfirmDelete(id)}
                  onEdit={handleEdit}
                />
              ))
      }

      {/* Add/Edit form */}
      <TaskForm
        open={showForm}
        onClose={() => { setShowForm(false); setEditTarget(null) }}
        onSave={handleSave}
        initialData={editTarget}
        selectedDate={selectedDate}
      />

      {/* Delete confirm */}
      {confirmDelete && (
        <div className="modal-overlay" onClick={() => setConfirmDelete(null)}>
          <div className="modal-box scale-in" style={{ width:340, textAlign:'center' }} onClick={e=>e.stopPropagation()}>
            <div style={{ fontSize:40, marginBottom:12 }}>🗑</div>
            <div className="modal-title" style={{ justifyContent:'center' }}>Delete Task?</div>
            <div style={{ fontSize:14, color:'var(--text2)', marginBottom:22 }}>This action cannot be undone.</div>
            <div style={{ display:'flex', gap:10, justifyContent:'center' }}>
              <button className="btn btn-secondary btn-sm" onClick={() => setConfirmDelete(null)}>Cancel</button>
              <button className="btn btn-danger btn-sm" onClick={() => handleDelete(confirmDelete)}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
