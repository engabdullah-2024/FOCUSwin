import { useState, useEffect } from 'react'
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, Cell
} from 'recharts'
import { analyticsService } from '../../services/analytics'
import { useAuthStore } from '../../store/useStore'
import { format, parseISO } from 'date-fns'
import { Skeleton } from '../ui/Skeleton'

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{ background:'var(--bg2)', border:'1px solid var(--border2)', borderRadius:8, padding:'10px 14px', fontSize:13 }}>
      <div style={{ color:'var(--text2)', marginBottom:4 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color, fontWeight:600 }}>{p.name}: {p.value}{p.name === 'Productivity' ? '%' : ''}</div>
      ))}
    </div>
  )
}

export function WeeklyBarChart() {
  const { user } = useAuthStore()
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    analyticsService.getWeeklyData(user.id).then(d => {
      setData(d.map(row => ({
        day: format(parseISO(row.log_date), 'EEE'),
        Productivity: row.pct,
        Done: row.done_tasks,
      })))
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [user])

  if (loading) return <Skeleton h={200} />

  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data} barSize={28} margin={{ top:4, right:4, left:-20, bottom:0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis dataKey="day" tick={{ fill:'var(--text3)', fontSize:12 }} axisLine={false} tickLine={false} />
        <YAxis domain={[0,100]} tick={{ fill:'var(--text3)', fontSize:11 }} axisLine={false} tickLine={false} />
        <Tooltip content={<CustomTooltip />} cursor={{ fill:'rgba(108,99,255,0.06)' }} />
        <Bar dataKey="Productivity" radius={[6,6,0,0]} name="Productivity">
          {data.map((entry, i) => (
            <Cell key={i} fill={entry.Productivity >= 80 ? '#22c980' : entry.Productivity >= 50 ? '#6c63ff' : '#ff5c6a'} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

export function MonthlyAreaChart() {
  const { user } = useAuthStore()
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    analyticsService.getMonthlyData(user.id).then(d => {
      setData(d.map(row => ({
        date: format(parseISO(row.log_date), 'MMM d'),
        Productivity: row.pct,
      })))
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [user])

  if (loading) return <Skeleton h={200} />

  return (
    <ResponsiveContainer width="100%" height={200}>
      <AreaChart data={data} margin={{ top:4, right:4, left:-20, bottom:0 }}>
        <defs>
          <linearGradient id="prodGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor="#6c63ff" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#6c63ff" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis dataKey="date" tick={{ fill:'var(--text3)', fontSize:11 }} axisLine={false} tickLine={false} interval={4} />
        <YAxis domain={[0,100]} tick={{ fill:'var(--text3)', fontSize:11 }} axisLine={false} tickLine={false} />
        <Tooltip content={<CustomTooltip />} />
        <Area type="monotone" dataKey="Productivity" stroke="#6c63ff" strokeWidth={2.5} fill="url(#prodGrad)" dot={false} />
      </AreaChart>
    </ResponsiveContainer>
  )
}

export function HeatmapGrid({ data = [] }) {
  // 7×5 heatmap of last 35 days
  const cells = Array.from({ length: 35 }, (_, i) => {
    const d = data[data.length - 35 + i]
    return d || { pct: 0 }
  })
  const color = (pct) => {
    if (pct === 0) return 'var(--bg4)'
    if (pct < 40)  return 'rgba(255,92,106,0.4)'
    if (pct < 70)  return 'rgba(245,185,66,0.5)'
    return 'rgba(34,201,128,0.6)'
  }
  return (
    <div style={{ display:'grid', gridTemplateColumns:'repeat(7,1fr)', gap:4 }}>
      {cells.map((c, i) => (
        <div key={i} title={`${c.pct}%`} style={{
          aspectRatio:'1', borderRadius:4,
          background: color(c.pct),
          transition:'all 0.2s',
          cursor:'default',
        }} />
      ))}
    </div>
  )
}

export function CategoryDonut({ stats }) {
  if (!stats?.total) return <div className="empty-state"><div className="empty-icon">📊</div><p>No data yet</p></div>
  const items = [
    { name:'Done',    value: stats.done,    color:'var(--green)' },
    { name:'Pending', value: stats.pending, color:'var(--yellow)' },
    { name:'Missed',  value: stats.missed,  color:'var(--red)' },
  ].filter(i => i.value > 0)

  const pct = stats.pct
  const stroke = pct >= 80 ? 'var(--green)' : pct >= 50 ? 'var(--accent)' : 'var(--red)'
  const circ = 2 * Math.PI * 42
  return (
    <div style={{ display:'flex', alignItems:'center', gap:24 }}>
      <div style={{ position:'relative', flexShrink:0 }}>
        <svg width={100} height={100} style={{ transform:'rotate(-90deg)' }}>
          <circle cx={50} cy={50} r={42} fill="none" stroke="var(--bg4)" strokeWidth={10} />
          <circle cx={50} cy={50} r={42} fill="none" stroke={stroke} strokeWidth={10}
            strokeDasharray={circ} strokeDashoffset={circ*(1-pct/100)} strokeLinecap="round"
            style={{ transition:'stroke-dashoffset 1s ease' }}
          />
        </svg>
        <div style={{ position:'absolute', inset:0, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center' }}>
          <div style={{ fontFamily:'var(--font-display)', fontSize:20, fontWeight:700, color:stroke }}>{pct}%</div>
        </div>
      </div>
      <div style={{ flex:1 }}>
        {items.map(item => (
          <div key={item.name} style={{ marginBottom:10 }}>
            <div style={{ display:'flex', justifyContent:'space-between', marginBottom:4, fontSize:13 }}>
              <span style={{ color:'var(--text2)' }}>{item.name}</span>
              <span style={{ fontWeight:600, color:item.color }}>{item.value}</span>
            </div>
            <div className="progress-wrap">
              <div className="progress-bar" style={{ width:`${stats.total?Math.round(item.value/stats.total*100):0}%`, background:item.color }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
