import { useEffect, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useTasks } from '../hooks/useTasks'
import { useTasksStore, useFriendsStore } from '../store/useStore'
import { WeeklyBarChart, CategoryDonut } from '../components/analytics/Charts'
import { analyticsService } from '../services/analytics'
import { localDB } from '../utils/localDB'
import { isConfigured } from '../services/supabase'
import { format } from 'date-fns'

const STREAK_DAYS = [
  {d:'M',s:'done'},{d:'T',s:'done'},{d:'W',s:'done'},
  {d:'T',s:'missed'},{d:'F',s:'done'},{d:'S',s:'today'},{d:'S',s:'future'},
]

export default function DashboardPage() {
  const { profile } = useAuth()
  const { tasks } = useTasks()
  const { getStats } = useTasksStore()
  const stats = getStats()
  const { friends } = useFriendsStore()
  const [streak, setStreak] = useState(5)

  useEffect(() => {
    if (!profile) return
    analyticsService.getCurrentStreak(profile.id).then(setStreak).catch(() => {})
  }, [profile])

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="page-content fade-in">
      {/* Header */}
      <div style={{ marginBottom:24 }}>
        <div style={{ fontFamily:'var(--font-display)', fontSize:26, marginBottom:4 }}>
          {greeting}, {profile?.fname} 👋
        </div>
        <div style={{ color:'var(--text2)', fontSize:14 }}>
          {format(new Date(), 'EEEE, MMMM d yyyy')} · {stats.pct >= 80 ? "You're crushing it today! 🔥" : stats.pct >= 50 ? "Good progress, keep going! 💪" : "Let's build some momentum! ⚡"}
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid-4" style={{ marginBottom:22 }}>
        {[
          { label:"Today's Tasks", value:stats.total, sub:'scheduled', color:'var(--accent2)' },
          { label:'Completed',     value:stats.done,  sub:'done today', color:'var(--green)' },
          { label:'Missed',        value:stats.missed, sub:'not completed', color:'var(--red)' },
          { label:'Productivity',  value:stats.pct+'%', sub:'completion rate', color: stats.pct>=80?'var(--green)':stats.pct>=50?'var(--yellow)':'var(--red)' },
        ].map((s,i) => (
          <div className="stat-card fade-in" key={i} style={{ animationDelay:`${i*0.07}s` }}>
            <div className="stat-label">{s.label}</div>
            <div className="stat-value" style={{ color:s.color }}>{s.value}</div>
            <div className="stat-sub">{s.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid-2" style={{ marginBottom:22 }}>
        {/* Today progress */}
        <div className="card">
          <div className="section-title">Today's Breakdown</div>
          <CategoryDonut stats={stats} />
          <hr className="divider" />
          <div style={{ maxHeight:180, overflowY:'auto' }}>
            {tasks.slice(0,5).map(t => (
              <div key={t.id} style={{ display:'flex', alignItems:'center', gap:8, marginBottom:8 }}>
                <div style={{
                  width:8, height:8, borderRadius:'50%', flexShrink:0,
                  background: t.status==='done'?'var(--green)':t.status==='missed'?'var(--red)':'var(--yellow)',
                }} />
                <span style={{ flex:1, fontSize:13, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap',
                  textDecoration:t.status==='done'?'line-through':'none',
                  color:t.status==='done'?'var(--text3)':'var(--text)',
                }}>{t.name}</span>
                <span style={{ fontSize:12, color:'var(--text3)' }}>{t.start_time}</span>
              </div>
            ))}
            {!tasks.length && <div style={{ fontSize:13, color:'var(--text3)', textAlign:'center', padding:'16px 0' }}>No tasks for today — add some!</div>}
          </div>
        </div>

        {/* Weekly streak */}
        <div className="card">
          <div className="section-title">Weekly Streak 🔥</div>
          <div style={{ display:'flex', gap:8, marginBottom:20, flexWrap:'wrap' }}>
            {STREAK_DAYS.map((d, i) => (
              <div key={i} style={{
                width:36, height:36, borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center',
                fontSize:12, fontWeight:700,
                background: d.s==='done'?'var(--green-bg)':d.s==='missed'?'var(--red-bg)':d.s==='today'?'var(--accent)':'var(--bg4)',
                color: d.s==='done'?'var(--green)':d.s==='missed'?'var(--red)':d.s==='today'?'#fff':'var(--text3)',
              }}>{d.d}</div>
            ))}
          </div>
          <div style={{ padding:'12px 14px', background:'var(--bg3)', borderRadius:'var(--radius-sm)', marginBottom:16 }}>
            <div style={{ fontSize:13, fontWeight:600, marginBottom:4 }}>Current Streak</div>
            <div style={{ fontFamily:'var(--font-display)', fontSize:28, color:'var(--yellow)' }}>{streak} days 🔥</div>
          </div>
          <hr className="divider" />
          <div style={{ fontSize:13, color:'var(--text2)', lineHeight:1.6 }}>
            🎯 Weekly target: <strong style={{ color:'var(--green)' }}>{profile?.weekly_target || 90}%</strong><br/>
            📊 Current: <strong style={{ color: stats.pct >= (profile?.weekly_target||90) ? 'var(--green)' : 'var(--yellow)' }}>{stats.pct}%</strong>
          </div>
        </div>
      </div>

      {/* Weekly chart */}
      <div className="card" style={{ marginBottom:22 }}>
        <div className="section-title">7-Day Productivity</div>
        <WeeklyBarChart />
      </div>

      {/* Friend activity */}
      <div className="card">
        <div className="section-title">Friend Activity</div>
        {!friends.length
          ? <div className="empty-state"><div className="empty-icon">👥</div><p>No friends yet. Go to Friends to add some!</p></div>
          : friends.map(f => {
              const ft = localDB.tasks.getByDate(f.id, format(new Date(),'yyyy-MM-dd'))
              const fdone = ft.filter(t=>t.status==='done').length
              const fpct = ft.length ? Math.round(fdone/ft.length*100) : 0
              const initials = ((f.fname?.[0]||'')+(f.lname?.[0]||'')).toUpperCase()
              return (
                <div key={f.id} style={{ display:'flex', alignItems:'center', gap:14, padding:'12px 0', borderBottom:'1px solid var(--border)' }}>
                  <div className="avatar avatar-md" style={{ background:f.color||'var(--green)' }}>{initials}</div>
                  <div style={{ flex:1 }}>
                    <div style={{ fontWeight:600, fontSize:14, marginBottom:6 }}>{f.fname} {f.lname}</div>
                    <div className="progress-wrap">
                      <div className="progress-bar" style={{ width:`${fpct}%`, background:f.color||'var(--green)' }} />
                    </div>
                  </div>
                  <div style={{ fontFamily:'var(--font-display)', fontSize:20, fontWeight:700, color:f.color||'var(--green)' }}>{fpct}%</div>
                  <div style={{ fontSize:12, color: fpct > stats.pct ? 'var(--red)':'var(--green)' }}>
                    {fpct > stats.pct ? '↑ Ahead' : fpct < stats.pct ? '↓ Behind' : '= Tied'}
                  </div>
                </div>
              )
            })
        }
      </div>
    </div>
  )
}
