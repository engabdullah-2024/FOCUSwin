import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import Modal from '../components/ui/Modal'

export default function ProfilePage() {
  const { profile, updateProfile, initials } = useAuth()
  const [showEdit, setShowEdit] = useState(false)
  const [showGoals, setShowGoals] = useState(false)
  const [form, setForm] = useState({})
  const [goals, setGoals] = useState({})
  const [saving, setSaving] = useState(false)

  const openEdit = () => {
    setForm({ ...profile })
    setShowEdit(true)
  }

  const openGoals = () => {
    setGoals({ ...profile })
    setShowGoals(true)
  }

  const saveProfile = async () => {
    setSaving(true)
    await updateProfile(form)
    setSaving(false)
    setShowEdit(false)
  }

  const saveGoals = async () => {
    setSaving(true)
    await updateProfile(goals)
    setSaving(false)
    setShowGoals(false)
  }

  const set = (k,v) => setForm(f => ({ ...f, [k]:v }))
  const setG = (k,v) => setGoals(g => ({ ...g, [k]:v }))

  if (!profile) return null

  const INFO_ROWS = [
    ['📧 Email', profile.email],
    ['📞 Phone', profile.phone || '—'],
    ['📍 Address', profile.address || '—'],
    ['🏫 University', profile.university || '—'],
    ['🆔 Student ID', profile.university_id || '—'],
    ['💼 Work Days', profile.work_days || '—'],
    ['🌅 Wake Up', profile.wake_time || '—'],
    ['🌙 Sleep Time', profile.sleep_time || '—'],
  ]

  return (
    <div className="page-content fade-in">
      <div style={{ fontFamily:'var(--font-display)', fontSize:22, marginBottom:20 }}>My Profile</div>

      {/* Hero */}
      <div style={{
        background:'linear-gradient(135deg,rgba(108,99,255,0.15),rgba(34,201,128,0.08))',
        border:'1px solid var(--border)', borderRadius:'var(--radius)', padding:28,
        display:'flex', alignItems:'center', gap:20, marginBottom:20, flexWrap:'wrap',
      }}>
        <div className="avatar avatar-xl" style={{ background: profile.color || 'var(--accent)' }}>
          {initials}
        </div>
        <div style={{ flex:1 }}>
          <div style={{ fontFamily:'var(--font-display)', fontSize:24, marginBottom:4 }}>
            {profile.fname} {profile.lname}
          </div>
          <div style={{ color:'var(--text2)', fontSize:14, marginBottom:10 }}>
            {profile.occupation || 'User'}{profile.university ? ' · ' + profile.university : ''}
          </div>
          <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
            {[profile.occupation, profile.university, profile.address].filter(Boolean).map(t => (
              <span key={t} className="badge badge-accent">{t}</span>
            ))}
          </div>
        </div>
        <button className="btn btn-primary btn-sm" onClick={openEdit}>✏️ Edit Profile</button>
      </div>

      <div className="grid-2" style={{ marginBottom:20 }}>
        {/* Personal info */}
        <div className="card">
          <div className="section-title">Personal Information</div>
          <table style={{ width:'100%', borderCollapse:'collapse', fontSize:14 }}>
            <tbody>
              {INFO_ROWS.map(([label, value]) => (
                <tr key={label} style={{ borderBottom:'1px solid var(--border)' }}>
                  <td style={{ padding:'10px 0', color:'var(--text2)', width:'42%' }}>{label}</td>
                  <td style={{ padding:'10px 0', fontWeight:500 }}>{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Study schedule */}
        <div className="card">
          <div className="section-title">Study Schedule</div>
          {profile.thu_classes ? (
            <>
              <div style={{ fontWeight:600, color:'var(--accent2)', marginBottom:6 }}>Thursday</div>
              <div style={{ fontSize:13, color:'var(--text2)', whiteSpace:'pre-line', marginBottom:14, lineHeight:1.7 }}>
                {profile.thu_classes}
              </div>
              <hr className="divider" />
            </>
          ) : null}
          {profile.fri_classes ? (
            <>
              <div style={{ fontWeight:600, color:'var(--accent2)', marginBottom:6 }}>Friday</div>
              <div style={{ fontSize:13, color:'var(--text2)', whiteSpace:'pre-line', lineHeight:1.7 }}>
                {profile.fri_classes}
              </div>
            </>
          ) : (
            <div className="empty-state" style={{ padding:'20px 0' }}>
              <p>No study schedule set</p>
              <button className="btn btn-secondary btn-sm" style={{ marginTop:10 }} onClick={openGoals}>Set Schedule</button>
            </div>
          )}
        </div>
      </div>

      {/* Goals */}
      <div className="card">
        <div className="section-title">Goals & Targets
          <button className="btn btn-secondary btn-sm" onClick={openGoals}>✏️ Edit Goals</button>
        </div>
        <div className="grid-2">
          <div>
            <div style={{ fontSize:11, color:'var(--text3)', fontWeight:700, letterSpacing:'0.5px', marginBottom:6 }}>MAIN GOAL</div>
            <div style={{ fontSize:14, lineHeight:1.6 }}>{profile.main_goal || 'Not set yet'}</div>
          </div>
          <div>
            <div style={{ fontSize:11, color:'var(--text3)', fontWeight:700, letterSpacing:'0.5px', marginBottom:6 }}>DAILY GOAL</div>
            <div style={{ fontSize:14, lineHeight:1.6 }}>{profile.daily_goal || 'Not set yet'}</div>
          </div>
        </div>
        <hr className="divider" />
        <div style={{ fontSize:13, color:'var(--text2)' }}>
          🎯 Weekly target: <strong style={{ color:'var(--green)' }}>{profile.weekly_target || 85}%</strong> completion rate
        </div>
      </div>

      {/* Edit Profile Modal */}
      <Modal open={showEdit} onClose={() => setShowEdit(false)} title="Edit Profile"
        footer={
          <>
            <button className="btn btn-secondary btn-sm" onClick={() => setShowEdit(false)}>Cancel</button>
            <button className="btn btn-primary btn-sm" onClick={saveProfile} disabled={saving}>
              {saving ? 'Saving…' : 'Save Changes'}
            </button>
          </>
        }
      >
        <div className="form-row">
          <div className="form-group"><label>First Name</label><input type="text" value={form.fname||''} onChange={e=>set('fname',e.target.value)} /></div>
          <div className="form-group"><label>Last Name</label><input type="text" value={form.lname||''} onChange={e=>set('lname',e.target.value)} /></div>
        </div>
        <div className="form-row">
          <div className="form-group"><label>Phone</label><input type="tel" value={form.phone||''} onChange={e=>set('phone',e.target.value)} /></div>
          <div className="form-group"><label>Address</label><input type="text" value={form.address||''} onChange={e=>set('address',e.target.value)} /></div>
        </div>
        <div className="form-row">
          <div className="form-group"><label>Occupation</label>
            <select value={form.occupation||'Student'} onChange={e=>set('occupation',e.target.value)}>
              {['Student','Teacher','Developer','Designer','Entrepreneur','Doctor','Other'].map(o=><option key={o}>{o}</option>)}
            </select>
          </div>
          <div className="form-group"><label>Profile Color</label>
            <select value={form.color||'#6c63ff'} onChange={e=>set('color',e.target.value)}>
              <option value="#6c63ff">Purple</option><option value="#22c980">Green</option>
              <option value="#ff5c6a">Red</option><option value="#f5b942">Amber</option>
              <option value="#3b9eff">Blue</option><option value="#e94fb0">Pink</option>
            </select>
          </div>
        </div>
        <div className="form-row">
          <div className="form-group"><label>University</label><input type="text" value={form.university||''} onChange={e=>set('university',e.target.value)} /></div>
          <div className="form-group"><label>Student ID</label><input type="text" value={form.university_id||''} onChange={e=>set('university_id',e.target.value)} /></div>
        </div>
        <div className="form-row">
          <div className="form-group"><label>Wake Up Time</label><input type="time" value={form.wake_time||''} onChange={e=>set('wake_time',e.target.value)} /></div>
          <div className="form-group"><label>Sleep Time</label><input type="time" value={form.sleep_time||''} onChange={e=>set('sleep_time',e.target.value)} /></div>
        </div>
        <div className="form-group"><label>Work Days</label><input type="text" value={form.work_days||''} onChange={e=>set('work_days',e.target.value)} placeholder="e.g. Saturday to Wednesday" /></div>
      </Modal>

      {/* Goals Modal */}
      <Modal open={showGoals} onClose={() => setShowGoals(false)} title="Goals & Study Schedule"
        footer={
          <>
            <button className="btn btn-secondary btn-sm" onClick={() => setShowGoals(false)}>Cancel</button>
            <button className="btn btn-primary btn-sm" onClick={saveGoals} disabled={saving}>
              {saving ? 'Saving…' : 'Save Goals'}
            </button>
          </>
        }
      >
        <div className="form-group"><label>Main Goal</label><input type="text" value={goals.main_goal||''} onChange={e=>setG('main_goal',e.target.value)} placeholder="e.g. Graduate with honors" /></div>
        <div className="form-group"><label>Daily Goal</label><input type="text" value={goals.daily_goal||''} onChange={e=>setG('daily_goal',e.target.value)} /></div>
        <div className="form-group"><label>Thursday Classes</label><textarea value={goals.thu_classes||''} onChange={e=>setG('thu_classes',e.target.value)} /></div>
        <div className="form-group"><label>Friday Classes</label><textarea value={goals.fri_classes||''} onChange={e=>setG('fri_classes',e.target.value)} /></div>
        <div className="form-group"><label>Weekly Target (%)</label><input type="number" min={50} max={100} value={goals.weekly_target||85} onChange={e=>setG('weekly_target',parseInt(e.target.value))} /></div>
      </Modal>
    </div>
  )
}
