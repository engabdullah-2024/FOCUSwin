'use client'

import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

interface ChartsProps {
  weeklyData?: any[]
  monthlyData?: any[]
}

export function WeeklyChart({ weeklyData }: { weeklyData?: any[] }) {
  if (!weeklyData?.length) {
    return (
      <div className="card" style={{ height: 280 }}>
        <div className="section-title">Weekly Progress</div>
        <div className="empty-state" style={{ padding: 20 }}>
          <p>No data yet</p>
        </div>
      </div>
    )
  }

  return (
    <div className="card" style={{ height: 280 }}>
      <div className="section-title">Weekly Progress</div>
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={weeklyData}>
          <XAxis
            dataKey="log_date"
            stroke="var(--text3)"
            fontSize={11}
            tickFormatter={(v) => v.slice(5)}
          />
          <YAxis stroke="var(--text3)" fontSize={11} />
          <Tooltip
            contentStyle={{
              background: 'var(--bg2)',
              border: '1px solid var(--border)',
              borderRadius: 8,
            }}
          />
          <Line
            type="monotone"
            dataKey="pct"
            stroke="var(--accent)"
            strokeWidth={2}
            dot={{ fill: 'var(--accent)', strokeWidth: 0 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

export function MonthlyChart({ monthlyData }: { monthlyData?: any[] }) {
  if (!monthlyData?.length) {
    return (
      <div className="card" style={{ height: 280 }}>
        <div className="section-title">Monthly Overview</div>
        <div className="empty-state" style={{ padding: 20 }}>
          <p>No data yet</p>
        </div>
      </div>
    )
  }

  return (
    <div className="card" style={{ height: 280 }}>
      <div className="section-title">Monthly Overview</div>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={monthlyData}>
          <XAxis
            dataKey="log_date"
            stroke="var(--text3)"
            fontSize={11}
            tickFormatter={(v) => v.slice(5)}
          />
          <YAxis stroke="var(--text3)" fontSize={11} />
          <Tooltip
            contentStyle={{
              background: 'var(--bg2)',
              border: '1px solid var(--border)',
              borderRadius: 8,
            }}
          />
          <Bar dataKey="done_tasks" fill="var(--green)" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export function StatsCards({ weeklyData }: { weeklyData?: any[] }) {
  const totalDone = weeklyData?.reduce((acc, d) => acc + (d.done_tasks || 0), 0) || 0
  const totalTasks = weeklyData?.reduce((acc, d) => acc + (d.total_tasks || 0), 0) || 0
  const avgPct = weeklyData?.length
    ? Math.round(weeklyData.reduce((acc, d) => acc + (d.pct || 0), 0) / weeklyData.length)
    : 0

  return (
    <div className="grid-3">
      <div className="stat-card">
        <div className="stat-label">Tasks Done (7d)</div>
        <div className="stat-value" style={{ color: 'var(--green)' }}>{totalDone}</div>
      </div>
      <div className="stat-card">
        <div className="stat-label">Total Tasks (7d)</div>
        <div className="stat-value">{totalTasks}</div>
      </div>
      <div className="stat-card">
        <div className="stat-label">Avg Completion</div>
        <div className="stat-value" style={{ color: 'var(--accent)' }}>{avgPct}%</div>
      </div>
    </div>
  )
}