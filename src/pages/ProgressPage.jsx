import { useEffect, useState } from 'react'
import { useTasks } from '../hooks/useTasks'
import { useAuthStore } from '../store/useStore'
import { analyticsService } from '../services/analytics'
import { WeeklyBarChart, CategoryDonut, HeatmapGrid } from '../components/analytics/Charts'
import { Skeleton } from '../components/ui/Skeleton'

export default function ProgressPage() {
  const { stats, tasks } = useTasks()
  const { user } = useAuthStore()
  const [streak, setStreak]       = useState(0)
  const [weekData, setWeekData]   = useState([])
  const [monthData, setMonthData] = useState([])
  const [loading, setLoading]     = useState(true)

  useEffect(() => {
    if (!user) return
    Promise.all([
      analyticsService.getCurrentStreak(user.id),
      analyticsService.getWeeklyData(user.id),
      analyticsService.getMonthlyData(user.id),
    ]).then(([s, w, m]) => {
      setStreak(s)
      setWeekData(w)
      setMonthData(m)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [user])

  // Category breakdown
  const catMap = {}
  tasks.forEach(t => {
    if (!catMap[t.category]) catMap[t.category] = { total: 0, done: 0 }
    catMap[t.category].total++
    if (t.status === 'done') catMap[t.category].done++
  })
  const categories = Object.entries(catMap).map(([cat, d]) => ({
    cat, total: d.total, done: d.done,
    pct: d.total ? Math.round(d.done / d.total * 100) : 0,
  })).sort((a, b) => b.pct - a.pct)

  const weekAvg = weekData.length
    ? Math.round(weekData.reduce((s, d) => s + (d.pct || 0), 0) / weekData.length)
    : 0
  const bestDay = weekData.reduce((best, d) => (!best || d.pct > best.pct) ? d : best, null)

  return (
    <div className="page-content fade-in">
      <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, marginBottom: 22 }}>Progress Tracking</div>

      {/* Top stats */}
      <div className="grid-4" style={{ marginBottom: 22 }}>
        {[
          { label: 'Week Avg',     value: loading ? '…' : weekAvg + '%',   color: 'var(--accent2)' },
          { label: 'Best Day',     value: loading ? '…' : bestDay ? bestDay.pct + '%' : '—', color: 'var(--green)' },
          { label: 'Streak 🔥',   value: loading ? '…' : streak + ' days', color: 'var(--yellow)' },
          { label: 'Total Done',   value: stats.done,                       color: 'var(--green)' },
        ].map((s, i) => (
          <div className="stat-card fade-in" key={i} style={{ animationDelay: `${i * 0.07}s` }}>
            <div className="stat-label">{s.label}</div>
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      <div className="grid-2" style={{ marginBottom: 22 }}>
        {/* Donut chart */}
        <div className="card">
          <div className="section-title">Today's Status</div>
          <CategoryDonut stats={stats} />
        </div>

        {/* All task statuses */}
        <div className="card">
          <div className="section-title">Task Breakdown</div>
          {[
            { label: 'Completed ✅', count: stats.done,    color: 'var(--green)',  bg: 'var(--green-bg)' },
            { label: 'Pending ⏳',   count: stats.pending, color: 'var(--yellow)', bg: 'var(--yellow-bg)' },
            { label: 'Missed ❌',    count: stats.missed,  color: 'var(--red)',    bg: 'var(--red-bg)' },
          ].map(item => (
            <div key={item.label} style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontSize: 13, color: 'var(--text2)' }}>{item.label}</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: item.color }}>{item.count} tasks</span>
              </div>
              <div className="progress-wrap">
                <div className="progress-bar" style={{
                  width: `${stats.total ? Math.round(item.count / stats.total * 100) : 0}%`,
                  background: item.color,
                }} />
              </div>
            </div>
          ))}

          <hr className="divider" />
          <div style={{ fontSize: 13, color: 'var(--text2)' }}>
            🎯 Target: <strong style={{ color: 'var(--green)' }}>90%</strong> &nbsp;·&nbsp;
            📊 Current: <strong style={{ color: stats.pct >= 90 ? 'var(--green)' : 'var(--yellow)' }}>{stats.pct}%</strong>
            {stats.pct >= 90
              ? <span style={{ color: 'var(--green)', marginLeft: 8 }}>🏆 Target met!</span>
              : <span style={{ color: 'var(--yellow)', marginLeft: 8 }}>+{90 - stats.pct}% to go</span>}
          </div>
        </div>
      </div>

      {/* Weekly bar chart */}
      <div className="card" style={{ marginBottom: 22 }}>
        <div className="section-title">7-Day Productivity</div>
        {loading ? <Skeleton h={200} /> : <WeeklyBarChart />}
      </div>

      {/* Heatmap */}
      <div className="card" style={{ marginBottom: 22 }}>
        <div className="section-title">30-Day Heatmap</div>
        <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 12, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <span>🟥 Below 40%</span><span>🟨 40–70%</span><span>🟩 Above 70%</span>
        </div>
        {loading ? <Skeleton h={80} /> : <HeatmapGrid data={monthData} />}
      </div>

      {/* Category performance */}
      <div className="card">
        <div className="section-title">Category Performance</div>
        {categories.length === 0 ? (
          <div className="empty-state" style={{ padding: '20px 0' }}>
            <p>No tasks yet — add some tasks to see category stats!</p>
          </div>
        ) : (
          categories.map(c => (
            <div key={c.cat} style={{ marginBottom: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                <span style={{ fontSize: 13, color: 'var(--text2)' }}>📂 {c.cat}</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: c.pct >= 80 ? 'var(--green)' : c.pct >= 50 ? 'var(--accent2)' : 'var(--red)' }}>
                  {c.done}/{c.total} · {c.pct}%
                </span>
              </div>
              <div className="progress-wrap">
                <div className="progress-bar" style={{
                  width: `${c.pct}%`,
                  background: c.pct >= 80 ? 'var(--green)' : c.pct >= 50 ? 'var(--accent)' : 'var(--red)',
                }} />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
