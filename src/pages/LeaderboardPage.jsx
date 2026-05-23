import { useEffect, useState } from 'react'
import { useAuthStore, useFriendsStore } from '../store/useStore'
import { localDB } from '../utils/localDB'
import { format } from 'date-fns'

const MEDALS = ['🥇', '🥈', '🥉']

export default function LeaderboardPage() {
  const { user } = useAuthStore()
  const { friends, setFriends } = useFriendsStore()
  const [board, setBoard] = useState([])

  useEffect(() => {
    if (!user) return
    const f = localDB.friends.get(user.id)
    setFriends(f)
  }, [user])

  useEffect(() => {
    if (!user) return
    const today = format(new Date(), 'yyyy-MM-dd')

    const myTasks = localDB.tasks.getByDate(user.id, today)
    const myDone  = myTasks.filter(t => t.status === 'done').length
    const myPct   = myTasks.length ? Math.round(myDone / myTasks.length * 100) : 0

    const entries = [
      {
        id: user.id, name: `${user.fname} ${user.lname}`, isMe: true,
        color: user.color || 'var(--accent)',
        pct: myPct, done: myDone, total: myTasks.length,
        streak: 5,
      },
      ...friends.map(f => {
        const ft   = localDB.tasks.getByDate(f.id, today)
        const done = ft.filter(t => t.status === 'done').length
        const pct  = ft.length ? Math.round(done / ft.length * 100) : 0
        return { id: f.id, name: `${f.fname} ${f.lname}`, isMe: false, color: f.color || 'var(--green)', pct, done, total: ft.length, streak: Math.floor(Math.random() * 7) }
      }),
    ].sort((a, b) => b.pct - a.pct)

    setBoard(entries)
  }, [user, friends])

  const myRank = board.findIndex(e => e.isMe) + 1

  return (
    <div className="page-content fade-in">
      <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, marginBottom: 8 }}>Leaderboard</div>
      <div style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 24 }}>
        Today's productivity rankings among you and your friends
      </div>

      {/* Your rank banner */}
      {myRank > 0 && (
        <div style={{
          background: 'linear-gradient(135deg, rgba(108,99,255,0.15), rgba(34,201,128,0.08))',
          border: '1px solid var(--accent)', borderRadius: 'var(--radius)', padding: '16px 20px',
          display: 'flex', alignItems: 'center', gap: 14, marginBottom: 24,
        }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 36, lineHeight: 1 }}>
            {MEDALS[myRank - 1] || `#${myRank}`}
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 16 }}>
              You're ranked #{myRank} today
            </div>
            <div style={{ fontSize: 13, color: 'var(--text2)', marginTop: 2 }}>
              {myRank === 1
                ? "🔥 You're at the top — keep it up!"
                : `Complete ${board[myRank - 2]?.pct - board[myRank - 1]?.pct + 1 || 1}% more tasks to move up!`}
            </div>
          </div>
        </div>
      )}

      {/* Podium (top 3) */}
      {board.length >= 2 && (
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 12, marginBottom: 28 }}>
          {[board[1], board[0], board[2]].filter(Boolean).map((entry, podiumIdx) => {
            const isCenter = podiumIdx === 1
            const heights  = [100, 130, 80]
            return (
              <div key={entry.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                <div className="avatar" style={{
                  width: isCenter ? 56 : 44, height: isCenter ? 56 : 44,
                  fontSize: isCenter ? 20 : 16,
                  background: entry.color,
                  border: entry.isMe ? '3px solid var(--accent2)' : 'none',
                }}>
                  {entry.name[0].toUpperCase()}
                </div>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text2)', maxWidth: 80, textAlign: 'center', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {entry.name.split(' ')[0]}
                </div>
                <div style={{ fontSize: 14, fontWeight: 700, color: entry.color }}>{entry.pct}%</div>
                <div style={{
                  width: isCenter ? 100 : 80, height: heights[podiumIdx],
                  background: `${entry.color}22`,
                  border: `2px solid ${entry.color}44`,
                  borderRadius: '8px 8px 0 0',
                  display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
                  paddingTop: 10, fontSize: 22,
                }}>
                  {MEDALS[[1,0,2][podiumIdx]] || `#${podiumIdx + 1}`}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Full ranking */}
      <div className="card">
        <div className="section-title">Full Rankings</div>
        {board.length === 0 && (
          <div className="empty-state" style={{ padding: '20px 0' }}>
            <div className="empty-icon">🏆</div>
            <p>Add friends to compete on the leaderboard!</p>
          </div>
        )}
        {board.map((entry, rank) => (
          <div key={entry.id} style={{
            display: 'flex', alignItems: 'center', gap: 14,
            padding: '12px 0', borderBottom: '1px solid var(--border)',
            background: entry.isMe ? 'rgba(108,99,255,0.04)' : 'transparent',
            borderRadius: 4,
          }}>
            <div style={{ width: 32, textAlign: 'center', fontSize: rank < 3 ? 20 : 14, fontWeight: 700, color: 'var(--text3)', fontFamily: 'var(--font-display)' }}>
              {rank < 3 ? MEDALS[rank] : `#${rank + 1}`}
            </div>
            <div className="avatar avatar-sm" style={{ background: entry.color }}>
              {entry.name[0].toUpperCase()}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: 14 }}>
                {entry.name}
                {entry.isMe && <span className="badge badge-accent" style={{ marginLeft: 8, fontSize: 10 }}>You</span>}
              </div>
              <div className="progress-wrap" style={{ marginTop: 5 }}>
                <div className="progress-bar" style={{ width: `${entry.pct}%`, background: entry.color }} />
              </div>
              <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 3 }}>
                {entry.done}/{entry.total} tasks · {entry.streak} day streak 🔥
              </div>
            </div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700, color: entry.color }}>{entry.pct}%</div>
          </div>
        ))}
      </div>
    </div>
  )
}
