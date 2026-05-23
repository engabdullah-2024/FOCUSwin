import { useState, useEffect } from 'react'
import { useAuthStore } from '../store/useStore'
import { localDB } from '../utils/localDB'
import Modal from '../components/ui/Modal'
import toast from 'react-hot-toast'
import { format } from 'date-fns'

const EMPTY_USER = { fname:'', lname:'', email:'', password:'', phone:'', address:'', occupation:'Student', color:'#6c63ff', university:'', university_id:'', work_days:'', wake_time:'', sleep_time:'', thu_classes:'', fri_classes:'', main_goal:'', daily_goal:'', weekly_target:85 }

export default function UsersPage() {
  const { user: currentUser } = useAuthStore()
  const [users, setUsers] = useState([])
  const [q, setQ] = useState('')
  const [modal, setModal] = useState(null) // null | 'add' | 'edit' | 'view'
  const [selected, setSelected] = useState(null)
  const [form, setForm] = useState(EMPTY_USER)
  const [saving, setSaving] = useState(false)

  const load = () => setUsers(localDB.profiles.getAll())
  useEffect(() => { load() }, [])

  const filtered = users.filter(u =>
    (`${u.fname} ${u.lname}`).toLowerCase().includes(q.toLowerCase()) ||
    (u.email||'').toLowerCase().includes(q.toLowerCase()) ||
    (u.occupation||'').toLowerCase().includes(q.toLowerCase())
  )

  const openAdd = () => { setForm({ ...EMPTY_USER }); setSelected(null); setModal('add') }
  const openEdit = (u) => { setForm({ ...u }); setSelected(u); setModal('edit') }
  const openView = (u) => { setSelected(u); setModal('view') }

  const set = (k,v) => setForm(f => ({ ...f, [k]:v }))

  const saveUser = async () => {
    if (!form.fname||!form.lname||!form.email) { toast.error('Name and email are required'); return }
    setSaving(true)
    try {
      if (modal === 'add') {
        if (!form.password) { toast.error('Password required for new users'); setSaving(false); return }
        localDB.profiles.create(form)
        toast.success('User created!')
      } else {
        localDB.profiles.update(selected.id, form)
        toast.success('User updated!')
      }
      load(); setModal(null)
    } catch (err) { toast.error(err.message) }
    setSaving(false)
  }

  const deleteUser = (u) => {
    if (u.id === currentUser?.id) { toast.error("Can't delete your own account"); return }
    if (!confirm(`Delete ${u.fname}? All their data will be removed.`)) return
    localDB.profiles.delete(u.id)
    load()
    toast.success('User deleted')
  }

  const today = format(new Date(), 'yyyy-MM-dd')

  return (
    <div className="page-content fade-in">
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:22, flexWrap:'wrap', gap:10 }}>
        <div style={{ fontFamily:'var(--font-display)', fontSize:22 }}>All Users</div>
        <button className="btn btn-primary btn-sm" onClick={openAdd}>+ Add New User</button>
      </div>

      {/* Stats */}
      <div className="grid-4" style={{ marginBottom:20 }}>
        {[
          { label:'Total Users', value:users.length, color:'var(--accent2)' },
          { label:'Students', value:users.filter(u=>u.occupation==='Student').length, color:'var(--green)' },
          { label:'Others', value:users.filter(u=>u.occupation!=='Student').length, color:'var(--yellow)' },
          { label:'Active Now', value:1, color:'var(--green)' },
        ].map((s,i) => (
          <div className="stat-card" key={i}>
            <div className="stat-label">{s.label}</div>
            <div className="stat-value" style={{ color:s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Search */}
      <div style={{ marginBottom:18 }}>
        <input type="text" value={q} onChange={e=>setQ(e.target.value)} placeholder="🔍  Search by name, email, occupation…" />
      </div>

      {/* Grid */}
      <div className="grid-auto">
        {filtered.map(u => {
          const initials = ((u.fname?.[0]||'')+(u.lname?.[0]||'')).toUpperCase()
          const ut = localDB.tasks.getByDate(u.id, today)
          const done = ut.filter(t=>t.status==='done').length
          const pct = ut.length ? Math.round(done/ut.length*100) : 0
          const isMe = u.id === currentUser?.id

          return (
            <div key={u.id} className="card card-hover" style={{ border:`1px solid ${isMe?'var(--accent)':'var(--border)'}`, cursor:'pointer' }}
              onClick={() => openView(u)}>
              <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:14 }}>
                <div className="avatar avatar-md" style={{ background:u.color||'var(--accent)' }}>{initials}</div>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontWeight:600, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{u.fname} {u.lname}</div>
                  <div style={{ fontSize:12, color:'var(--text3)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{u.email}</div>
                </div>
                {isMe && <span className="badge badge-accent">You</span>}
              </div>
              <div style={{ display:'flex', gap:6, flexWrap:'wrap', marginBottom:12 }}>
                <span className="badge badge-blue">{u.occupation||'User'}</span>
                {u.university && <span className="badge badge-done" style={{ fontSize:10 }}>{u.university}</span>}
              </div>
              <div style={{ fontSize:12, color:'var(--text3)', marginBottom:5 }}>Productivity today</div>
              <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                <div className="progress-wrap" style={{ flex:1 }}>
                  <div className="progress-bar" style={{ width:`${pct}%`, background:u.color||'var(--accent)' }} />
                </div>
                <span style={{ fontWeight:700, fontSize:13, color:u.color||'var(--accent)' }}>{pct}%</span>
              </div>
              <div style={{ display:'flex', gap:8, marginTop:12, justifyContent:'flex-end' }} onClick={e=>e.stopPropagation()}>
                <button className="btn btn-secondary btn-xs" onClick={() => openEdit(u)}>✏️ Edit</button>
                {!isMe && <button className="btn btn-danger btn-xs" onClick={() => deleteUser(u)}>🗑 Delete</button>}
              </div>
            </div>
          )
        })}
        {!filtered.length && (
          <div className="empty-state" style={{ gridColumn:'1/-1' }}>
            <div className="empty-icon">🔍</div>
            <p>No users match your search</p>
          </div>
        )}
      </div>

      {/* View Modal */}
      {selected && (
        <Modal open={modal==='view'} onClose={() => setModal(null)} title={`${selected.fname} ${selected.lname}`}
          footer={
            <>
              <button className="btn btn-secondary btn-sm" onClick={() => setModal(null)}>Close</button>
              <button className="btn btn-primary btn-sm" onClick={() => setModal('edit')}>Edit User</button>
            </>
          }
        >
          <div style={{ display:'flex', alignItems:'center', gap:16, marginBottom:20 }}>
            <div className="avatar avatar-lg" style={{ background:selected.color||'var(--accent)' }}>
              {((selected.fname?.[0]||'')+(selected.lname?.[0]||'')).toUpperCase()}
            </div>
            <div>
              <div style={{ fontFamily:'var(--font-display)', fontSize:18 }}>{selected.fname} {selected.lname}</div>
              <div style={{ fontSize:13, color:'var(--text2)' }}>{selected.email}</div>
              <div style={{ display:'flex', gap:6, marginTop:6 }}>
                <span className="badge badge-blue">{selected.occupation}</span>
                {selected.university && <span className="badge badge-done">{selected.university}</span>}
              </div>
            </div>
          </div>
          <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
            <tbody>
              {[
                ['Phone', selected.phone], ['Address', selected.address],
                ['Student ID', selected.university_id], ['Work Days', selected.work_days],
                ['Wake Up', selected.wake_time], ['Sleep', selected.sleep_time],
                ['Weekly Target', (selected.weekly_target||85)+'%'],
              ].filter(([,v])=>v).map(([l,v]) => (
                <tr key={l} style={{ borderBottom:'1px solid var(--border)' }}>
                  <td style={{ padding:'9px 0', color:'var(--text2)', width:'40%' }}>{l}</td>
                  <td style={{ padding:'9px 0', fontWeight:500 }}>{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {selected.main_goal && <div style={{ marginTop:14, padding:'12px 14px', background:'var(--bg3)', borderRadius:'var(--radius-sm)' }}>
            <div style={{ fontSize:11, color:'var(--text3)', fontWeight:700, marginBottom:4 }}>MAIN GOAL</div>
            <div style={{ fontSize:13 }}>{selected.main_goal}</div>
          </div>}
          {selected.thu_classes && <div style={{ marginTop:10, padding:'12px 14px', background:'var(--bg3)', borderRadius:'var(--radius-sm)' }}>
            <div style={{ fontSize:11, color:'var(--text3)', fontWeight:700, marginBottom:4 }}>THURSDAY CLASSES</div>
            <div style={{ fontSize:13, whiteSpace:'pre-line' }}>{selected.thu_classes}</div>
          </div>}
        </Modal>
      )}

      {/* Add/Edit Modal */}
      <Modal open={modal==='add'||modal==='edit'} onClose={() => setModal(null)}
        title={modal==='add' ? 'Add New User' : `Edit — ${selected?.fname}`}
        wide
        footer={
          <>
            <button className="btn btn-secondary btn-sm" onClick={() => setModal(null)}>Cancel</button>
            <button className="btn btn-primary btn-sm" onClick={saveUser} disabled={saving}>
              {saving ? 'Saving…' : modal==='add' ? 'Create User' : 'Save Changes'}
            </button>
          </>
        }
      >
        <div style={{ background:'var(--bg3)', borderRadius:'var(--radius-sm)', padding:'10px 14px', marginBottom:18, fontSize:13, color:'var(--text2)' }}>
          Only Name and Email are required. Fill in the rest as available.
        </div>
        <div style={{ fontSize:11, color:'var(--text3)', fontWeight:700, letterSpacing:'0.8px', textTransform:'uppercase', marginBottom:10 }}>Personal</div>
        <div className="form-row">
          <div className="form-group"><label>First Name *</label><input type="text" value={form.fname} onChange={e=>set('fname',e.target.value)} /></div>
          <div className="form-group"><label>Last Name *</label><input type="text" value={form.lname} onChange={e=>set('lname',e.target.value)} /></div>
        </div>
        <div className="form-row">
          <div className="form-group"><label>Email *</label><input type="email" value={form.email} onChange={e=>set('email',e.target.value)} /></div>
          <div className="form-group"><label>Password {modal==='add'?'*':''}</label><input type="password" value={form.password||''} onChange={e=>set('password',e.target.value)} /></div>
        </div>
        <div className="form-row">
          <div className="form-group"><label>Phone</label><input type="tel" value={form.phone||''} onChange={e=>set('phone',e.target.value)} /></div>
          <div className="form-group"><label>Address</label><input type="text" value={form.address||''} onChange={e=>set('address',e.target.value)} /></div>
        </div>
        <div className="form-row">
          <div className="form-group"><label>Occupation</label><select value={form.occupation} onChange={e=>set('occupation',e.target.value)}>{['Student','Teacher','Developer','Designer','Other'].map(o=><option key={o}>{o}</option>)}</select></div>
          <div className="form-group"><label>Color</label><select value={form.color} onChange={e=>set('color',e.target.value)}><option value="#6c63ff">Purple</option><option value="#22c980">Green</option><option value="#ff5c6a">Red</option><option value="#f5b942">Amber</option><option value="#3b9eff">Blue</option><option value="#e94fb0">Pink</option></select></div>
        </div>
        <hr className="divider" />
        <div style={{ fontSize:11, color:'var(--text3)', fontWeight:700, letterSpacing:'0.8px', textTransform:'uppercase', marginBottom:10 }}>Academic</div>
        <div className="form-row">
          <div className="form-group"><label>University</label><input type="text" value={form.university||''} onChange={e=>set('university',e.target.value)} /></div>
          <div className="form-group"><label>Student ID</label><input type="text" value={form.university_id||''} onChange={e=>set('university_id',e.target.value)} /></div>
        </div>
        <div className="form-row">
          <div className="form-group"><label>Wake Up</label><input type="time" value={form.wake_time||''} onChange={e=>set('wake_time',e.target.value)} /></div>
          <div className="form-group"><label>Sleep Time</label><input type="time" value={form.sleep_time||''} onChange={e=>set('sleep_time',e.target.value)} /></div>
        </div>
        <div className="form-group"><label>Work Days</label><input type="text" value={form.work_days||''} onChange={e=>set('work_days',e.target.value)} placeholder="e.g. Saturday to Wednesday" /></div>
        <div className="form-group"><label>Thursday Classes</label><textarea value={form.thu_classes||''} onChange={e=>set('thu_classes',e.target.value)} /></div>
        <div className="form-group"><label>Friday Classes</label><textarea value={form.fri_classes||''} onChange={e=>set('fri_classes',e.target.value)} /></div>
        <div className="form-group"><label>Main Goal</label><input type="text" value={form.main_goal||''} onChange={e=>set('main_goal',e.target.value)} /></div>
        <div className="form-group"><label>Weekly Target (%)</label><input type="number" min={50} max={100} value={form.weekly_target||85} onChange={e=>set('weekly_target',parseInt(e.target.value))} /></div>
      </Modal>
    </div>
  )
}
