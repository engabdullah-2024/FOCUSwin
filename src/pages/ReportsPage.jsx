import { useState } from 'react'
import { WeeklyBarChart, MonthlyAreaChart } from '../components/analytics/Charts'
import { useTasks } from '../hooks/useTasks'

export default function ReportsPage() {
  const [tab, setTab] = useState('weekly')
  const { stats } = useTasks()

  return (
    <div className="page-content fade-in">
      <div style={{ fontFamily:'var(--font-display)', fontSize:22, marginBottom:20 }}>Reports & Analytics</div>

      <div className="chip-row">
        {['weekly','monthly'].map(t => (
          <div key={t} className={`chip ${tab===t?'active':''}`} onClick={() => setTab(t)}>
            {t.charAt(0).toUpperCase()+t.slice(1)}
          </div>
        ))}
      </div>

      {tab === 'weekly' && (
        <div className="fade-in">
          <div className="grid-4" style={{ marginBottom:20 }}>
            {[
              { label:'Avg Completion', value: stats.pct+'%', color:'var(--accent2)' },
              { label:'Tasks Done',     value: stats.done,    color:'var(--green)' },
              { label:'Tasks Missed',   value: stats.missed,  color:'var(--red)' },
              { label:'Streak',         value: '5 days 🔥',   color:'var(--yellow)' },
            ].map((s,i) => (
              <div className="stat-card" key={i}>
                <div className="stat-label">{s.label}</div>
                <div className="stat-value" style={{ color:s.color }}>{s.value}</div>
              </div>
            ))}
          </div>
          <div className="card" style={{ marginBottom:20 }}>
            <div className="section-title">7-Day Productivity</div>
            <WeeklyBarChart />
          </div>
          <div className="card">
            <div className="section-title">Day Breakdown</div>
            {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((d,i) => {
              const vals = [72,88,65,90,stats.pct,0,0]
              return (
                <div key={d} style={{ display:'flex', alignItems:'center', gap:12, marginBottom:10 }}>
                  <div style={{ fontSize:12, color:'var(--text2)', width:28, fontWeight:500 }}>{d}</div>
                  <div className="progress-wrap" style={{ flex:1 }}>
                    <div className="progress-bar progress-accent" style={{ width:`${vals[i]}%` }} />
                  </div>
                  <div style={{ fontSize:12, color:'var(--text2)', width:40, textAlign:'right' }}>
                    {vals[i]>0 ? vals[i]+'%' : '—'}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {tab === 'monthly' && (
        <div className="fade-in">
          <div className="grid-4" style={{ marginBottom:20 }}>
            {[
              { label:'Avg Productivity', value:'76%',   color:'var(--accent2)' },
              { label:'Best Week',        value:'Week 2', color:'var(--green)' },
              { label:'Total Done',       value:142,     color:'var(--green)' },
              { label:'Total Missed',     value:38,      color:'var(--red)' },
            ].map((s,i) => (
              <div className="stat-card" key={i}>
                <div className="stat-label">{s.label}</div>
                <div className="stat-value" style={{ color:s.color }}>{s.value}</div>
              </div>
            ))}
          </div>
          <div className="card" style={{ marginBottom:20 }}>
            <div className="section-title">30-Day Trend</div>
            <MonthlyAreaChart />
          </div>
          <div className="card">
            <div className="section-title">💡 Monthly Insights</div>
            <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
              {[
                { icon:'📈', text:'Your productivity peaks on Thursdays. Schedule your hardest tasks then.' },
                { icon:'⚠️', text:'Mondays tend to be your lowest — try preparing your task list on Sunday evening.' },
                { icon:'🔥', text:'You\'ve maintained a 5-day streak — your longest this month!' },
                { icon:'🎯', text:'You\'re 8% above your weekly target of 90%. Excellent consistency.' },
              ].map((tip,i) => (
                <div key={i} style={{ display:'flex', gap:12, padding:'12px 14px', background:'var(--bg3)', borderRadius:'var(--radius-sm)' }}>
                  <span style={{ fontSize:20 }}>{tip.icon}</span>
                  <span style={{ fontSize:13, color:'var(--text2)', lineHeight:1.6 }}>{tip.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
