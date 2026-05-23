import { usePomodoro } from '../../hooks/usePomodoro'
import { usePomodoroStore } from '../../store/useStore'

export default function PomodoroTimer() {
  const { formatted, progressPct, isRunning, mode, sessions, start, pause, reset, setMode } = usePomodoro()
  const { settings, updateSettings, linkedTaskId } = usePomodoroStore()

  const MODES = [
    { id:'focus', label:'Focus', mins: settings.focus },
    { id:'short', label:'Short Break', mins: settings.short },
    { id:'long',  label:'Long Break',  mins: settings.long },
  ]

  const modeColor = mode === 'focus' ? 'var(--accent)' : mode === 'short' ? 'var(--green)' : 'var(--blue)'
  const circumference = 2 * Math.PI * 54

  return (
    <div className="card fade-in" style={{ textAlign:'center', maxWidth:400, margin:'0 auto' }}>
      {/* Mode selector */}
      <div style={{ display:'flex', gap:8, justifyContent:'center', marginBottom:28 }}>
        {MODES.map(m => (
          <button
            key={m.id}
            className={`chip ${mode === m.id ? 'active' : ''}`}
            onClick={() => setMode(m.id)}
            style={{ fontSize:13 }}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Circular timer */}
      <div style={{ position:'relative', display:'inline-block', marginBottom:24 }}>
        <svg width={128} height={128} style={{ transform:'rotate(-90deg)' }}>
          <circle cx={64} cy={64} r={54} fill="none" stroke="var(--bg4)" strokeWidth={8} />
          <circle
            cx={64} cy={64} r={54} fill="none"
            stroke={modeColor} strokeWidth={8}
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - progressPct / 100)}
            strokeLinecap="round"
            style={{ transition:'stroke-dashoffset 1s linear' }}
          />
        </svg>
        <div style={{ position:'absolute', inset:0, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center' }}>
          <div style={{ fontFamily:'var(--font-display)', fontSize:28, fontWeight:700, letterSpacing:2, color: modeColor }}>{formatted}</div>
          <div style={{ fontSize:11, color:'var(--text3)', textTransform:'uppercase', letterSpacing:1, marginTop:2 }}>{mode}</div>
        </div>
      </div>

      {/* Controls */}
      <div style={{ display:'flex', gap:10, justifyContent:'center', marginBottom:20 }}>
        <button className="btn btn-secondary btn-sm" onClick={reset}>↺ Reset</button>
        <button
          className="btn btn-sm"
          style={{ background: modeColor, color:'#fff', minWidth:90 }}
          onClick={isRunning ? pause : start}
        >
          {isRunning ? '⏸ Pause' : '▶ Start'}
        </button>
      </div>

      {/* Sessions */}
      <div style={{ display:'flex', gap:6, justifyContent:'center', marginBottom:20 }}>
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} style={{
            width:10, height:10, borderRadius:'50%',
            background: i < (sessions % 4) ? modeColor : 'var(--bg4)',
            transition:'background 0.3s',
          }} />
        ))}
      </div>
      <div style={{ fontSize:13, color:'var(--text3)' }}>
        🍅 {sessions} session{sessions !== 1 ? 's' : ''} completed today
      </div>

      <hr className="divider" />

      {/* Settings */}
      <div>
        <div style={{ fontSize:13, color:'var(--text2)', fontWeight:600, marginBottom:12 }}>Timer Settings (minutes)</div>
        <div className="form-row-3">
          {[
            { key:'focus', label:'Focus' },
            { key:'short', label:'Short' },
            { key:'long',  label:'Long' },
          ].map(s => (
            <div key={s.key} className="form-group" style={{ marginBottom:0 }}>
              <label style={{ fontSize:12, textAlign:'center', display:'block' }}>{s.label}</label>
              <input
                type="number" min={1} max={90} value={settings[s.key]}
                onChange={e => updateSettings({ ...settings, [s.key]: parseInt(e.target.value)||25 })}
                style={{ textAlign:'center' }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Tips */}
      <div style={{ marginTop:16, padding:'12px 14px', background:'var(--bg3)', borderRadius:'var(--radius-sm)', fontSize:13, color:'var(--text2)', textAlign:'left', lineHeight:1.6 }}>
        💡 <strong>How it works:</strong> Work focused for 25 min, then take a 5 min break. After 4 sessions, take a long break (15 min).
      </div>
    </div>
  )
}
