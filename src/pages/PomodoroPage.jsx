import PomodoroTimer from '../components/pomodoro/PomodoroTimer'

export default function PomodoroPage() {
  return (
    <div className="page-content fade-in">
      <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, marginBottom: 8 }}>Focus Timer</div>
      <div style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 28 }}>
        Use the Pomodoro technique to stay focused. Work in 25-min sprints, rest in between.
      </div>
      <PomodoroTimer />
    </div>
  )
}
