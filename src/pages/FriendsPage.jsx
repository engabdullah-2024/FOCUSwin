import { useState, useEffect } from 'react'
import { useFriendsStore, useAuthStore } from '../store/useStore'
import { localDB } from '../utils/localDB'
import { format } from 'date-fns'
import toast from 'react-hot-toast'

export default function FriendsPage() {
  const { user } = useAuthStore()
  const { friends, setFriends } = useFriendsStore()
  const [email, setEmail] = useState('')
  const [adding, setAdding] = useState(false)

  useEffect(() => {
    if (!user) return
    const f = localDB.friends.get(user.id)
    setFriends(f)
  }, [user])

  const addFriend = async () => {
    if (!email.trim()) return
    setAdding(true)
    try {
      const newFriend = localDB.friends.add(user.id, email.trim())
      setFriends(localDB.friends.get(user.id))
      setEmail('')
      toast.success(`${newFriend.fname} added as a friend!`)
    } catch (err) {
      toast.error(err.message)
    } finally {
      setAdding(false)
    }
  }

  const removeFriend = (friendId, name) => {
    localDB.friends.remove(user.id, friendId)
    setFriends(localDB.friends.get(user.id))
    toast.success(`${name} removed from friends`)
  }

  const today = format(new Date(), 'yyyy-MM-dd')
  const myTasks = localDB.tasks.getByDate(user?.id, today)
  const myStats = { total: myTasks.length, done: myTasks.filter(t=>t.status==='done').length }
  const myPct = myStats.total ? Math.round(myStats.done/myStats.total*100) : 0

  // Leaderboard: me + friends
  const leaderboard = [
    { id:user?.id, name:(user?.fname||'')+ ' '+(user?.lname||''), pct:myPct, color:user?.color||'var(--accent)', isMe:true },
    ...friends.map(f => {
      const ft = localDB.tasks.getByDate(f.id, today)
      const done = ft.filter(t=>t.status==='done').length
      const pct = ft.length ? Math.round(done/ft.length*100) : 0
      return { id:f.id, name:`${f.fname} ${f.lname}`, pct, color:f.color||'var(--green)', isMe:false }
    }),
  ].sort((a,b) => b.pct - a.pct)

  return (
    <div className="page-content fade-in">
      <div style={{ fontFamily:'var(--font-display)', fontSize:22, marginBottom:20 }}>Friends & Accountability</div>

      {/* Add friend */}
      <div className="card" style={{ marginBottom:20 }}>
        <div className="section-title">Add Friend</div>
        <div style={{ display:'flex', gap:10 }}>
          <input
            type="email" value={email}
            onChange={e => setEmail(e.target.value)}
            onKeyDown={e => e.key==='Enter' && addFriend()}
            placeholder="Enter friend's email address (try: friend@gmail.com)"
            style={{ flex:1 }}
          />
          <button className="btn btn-primary btn-sm" onClick={addFriend} disabled={adding || !email.trim()}>
            {adding ? 'Adding…' : 'Add Friend'}
          </button>
        </div>
        <div style={{ fontSize:12, color:'var(--text3)', marginTop:8 }}>
          💡 Demo: try adding <strong>friend@gmail.com</strong> to see the system in action
        </div>
      </div>

      <div className="grid-2">
        {/* Friends list */}
        <div>
          <div className="section-title">My Friends ({friends.length})</div>
          {!friends.length
            ? <div className="empty-state"><div className="empty-icon">👥</div><p>No friends yet. Add one above!</p></div>
            : friends.map(f => {
                const ft = localDB.tasks.getByDate(f.id, today)
                const done = ft.filter(t=>t.status==='done').length
                const pct = ft.length ? Math.round(done/ft.length*100) : 0
                const initials = ((f.fname?.[0]||'')+(f.lname?.[0]||'')).toUpperCase()
                const isOnline = Math.random() > 0.4
                return (
                  <div key={f.id} className="card card-hover" style={{ marginBottom:10, cursor:'default' }}>
                    <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                      <div style={{ position:'relative' }}>
                        <div className="avatar avatar-md" style={{ background:f.color||'var(--green)' }}>{initials}</div>
                        {isOnline && <div className="online-dot" style={{ position:'absolute', bottom:0, right:0 }} />}
                      </div>
                      <div style={{ flex:1 }}>
                        <div style={{ fontWeight:600, fontSize:14 }}>{f.fname} {f.lname}</div>
                        <div style={{ fontSize:12, color:'var(--text3)' }}>{f.occupation||'Student'} · {isOnline?'🟢 Online':'🔴 Offline'}</div>
                        <div className="progress-wrap" style={{ marginTop:6 }}>
                          <div className="progress-bar" style={{ width:`${pct}%`, background:f.color||'var(--green)' }} />
                        </div>
                        <div style={{ fontSize:12, color:'var(--text3)', marginTop:3 }}>{pct}% today · {done}/{ft.length} tasks</div>
                      </div>
                      <div style={{ display:'flex', flexDirection:'column', alignItems:'flex-end', gap:6 }}>
                        <div style={{ fontFamily:'var(--font-display)', fontSize:22, color:f.color||'var(--green)' }}>{pct}%</div>
                        <button className="btn btn-danger btn-xs" onClick={() => removeFriend(f.id, f.fname)}>Remove</button>
                      </div>
                    </div>
                  </div>
                )
              })
          }
        </div>

        {/* Accountability comparison */}
        <div>
          <div className="section-title">🏆 Leaderboard</div>
          <div className="card">
            {leaderboard.map((u, rank) => (
              <div key={u.id} style={{
                display:'flex', alignItems:'center', gap:12,
                padding:'12px 0', borderBottom:'1px solid var(--border)',
              }}>
                <div style={{ width:28, textAlign:'center', fontFamily:'var(--font-display)', fontSize:18,
                  color: rank===0?'var(--yellow)':rank===1?'var(--text2)':'var(--text3)',
                }}>
                  {rank===0?'🥇':rank===1?'🥈':rank===2?'🥉':`#${rank+1}`}
                </div>
                <div className="avatar avatar-sm" style={{ background:u.color }}>{u.name[0].toUpperCase()}</div>
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight:600, fontSize:13 }}>{u.name} {u.isMe && <span className="badge badge-accent" style={{ fontSize:10 }}>You</span>}</div>
                  <div className="progress-wrap" style={{ marginTop:4 }}>
                    <div className="progress-bar" style={{ width:`${u.pct}%`, background:u.color }} />
                  </div>
                </div>
                <div style={{ fontWeight:700, fontSize:16, color:u.color }}>{u.pct}%</div>
              </div>
            ))}
            {leaderboard.length <= 1 && (
              <div style={{ fontSize:13, color:'var(--text3)', padding:'12px 0', textAlign:'center' }}>Add friends to see the leaderboard!</div>
            )}
          </div>

          {/* Head to head */}
          {friends.length > 0 && (
            <>
              <div className="section-title" style={{ marginTop:20 }}>Head-to-Head</div>
              {friends.slice(0,3).map(f => {
                const ft = localDB.tasks.getByDate(f.id, today)
                const fpct = ft.length ? Math.round(ft.filter(t=>t.status==='done').length/ft.length*100) : 0
                return (
                  <div key={f.id} className="card" style={{ marginBottom:10 }}>
                    <div style={{ display:'grid', gridTemplateColumns:'1fr auto 1fr', gap:12, alignItems:'center' }}>
                      <div>
                        <div style={{ fontSize:12, color:'var(--text2)', marginBottom:4 }}>You</div>
                        <div className="progress-wrap">
                          <div className="progress-bar" style={{ width:`${myPct}%`, background:'var(--accent)' }} />
                        </div>
                        <div style={{ fontSize:13, fontWeight:700, color:'var(--accent)', marginTop:3 }}>{myPct}%</div>
                      </div>
                      <div style={{ fontSize:12, color:'var(--text3)', fontWeight:700, textAlign:'center' }}>VS</div>
                      <div>
                        <div style={{ fontSize:12, color:'var(--text2)', marginBottom:4, textAlign:'right' }}>{f.fname}</div>
                        <div className="progress-wrap">
                          <div className="progress-bar" style={{ width:`${fpct}%`, background:f.color||'var(--green)', marginLeft:'auto' }} />
                        </div>
                        <div style={{ fontSize:13, fontWeight:700, color:f.color||'var(--green)', marginTop:3, textAlign:'right' }}>{fpct}%</div>
                      </div>
                    </div>
                    <div style={{ fontSize:12, color:'var(--text3)', textAlign:'center', marginTop:8 }}>
                      {myPct > fpct ? '🏆 You\'re ahead!' : myPct === fpct ? '🤝 Tied!' : '💪 Friend is ahead — catch up!'}
                    </div>
                  </div>
                )
              })}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
