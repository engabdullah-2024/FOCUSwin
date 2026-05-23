import { useEffect } from 'react'
import { useNotifStore, useAuthStore } from '../store/useStore'
import { notificationsService } from '../services/notifications'
import { localDB } from '../utils/localDB'
import { isConfigured } from '../services/supabase'
import { formatDistanceToNow } from 'date-fns'

const ICONS = { bell: '🔔', check: '✅', warn: '⚠️', info: 'ℹ️', friend: '👥' }
const COLORS = {
  bell:   { bg: 'var(--blue-bg)',   color: 'var(--blue)'   },
  check:  { bg: 'var(--green-bg)',  color: 'var(--green)'  },
  warn:   { bg: 'var(--yellow-bg)', color: 'var(--yellow)' },
  info:   { bg: 'var(--blue-bg)',   color: 'var(--blue)'   },
  friend: { bg: 'var(--pink-bg)',   color: 'var(--pink)'   },
}

export default function NotificationsPage() {
  const { user } = useAuthStore()
  const { notifications, setNotifications, markRead, markAllRead } = useNotifStore()

  useEffect(() => {
    if (!user) return
    const load = async () => {
      const data = isConfigured
        ? await notificationsService.getAll(user.id)
        : localDB.notifications.get(user.id)
      setNotifications(data)
    }
    load()

    // Realtime subscription
    if (isConfigured) {
      const sub = notificationsService.subscribeToNotifications(user.id, (payload) => {
        if (payload.eventType === 'INSERT') {
          setNotifications([payload.new, ...notifications])
          notificationsService.showBrowserNotif('FOCUSwin', payload.new.body || payload.new.title)
        }
      })
      return () => sub.unsubscribe?.()
    }
  }, [user])

  const handleMarkRead = async (id) => {
    markRead(id)
    if (isConfigured) await notificationsService.markRead(id)
  }

  const handleMarkAllRead = async () => {
    markAllRead()
    if (isConfigured && user) await notificationsService.markAllRead(user.id)
    else if (user) localDB.notifications.markAllRead(user.id)
  }

  const unread = notifications.filter(n => !n.read)

  return (
    <div className="page-content fade-in">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22, flexWrap: 'wrap', gap: 10 }}>
        <div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 22 }}>Notifications</div>
          <div style={{ fontSize: 13, color: 'var(--text2)', marginTop: 2 }}>
            {unread.length > 0 ? `${unread.length} unread` : 'All caught up!'}
          </div>
        </div>
        {unread.length > 0 && (
          <button className="btn btn-secondary btn-sm" onClick={handleMarkAllRead}>
            ✓ Mark all read
          </button>
        )}
      </div>

      {!notifications.length ? (
        <div className="empty-state">
          <div className="empty-icon">🔔</div>
          <p>No notifications yet</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {notifications.map((n, i) => {
            const typeKey = n.type || 'bell'
            const style = COLORS[typeKey] || COLORS.bell
            const timeAgo = (() => {
              try { return formatDistanceToNow(new Date(n.created_at), { addSuffix: true }) }
              catch { return '' }
            })()

            return (
              <div
                key={n.id || i}
                className="card"
                onClick={() => !n.read && handleMarkRead(n.id)}
                style={{
                  display: 'flex', gap: 14, alignItems: 'flex-start', cursor: n.read ? 'default' : 'pointer',
                  borderLeft: `3px solid ${n.read ? 'transparent' : style.color}`,
                  opacity: n.read ? 0.7 : 1,
                  transition: 'all 0.2s',
                  animation: `fadeIn 0.25s ease ${i * 0.04}s both`,
                }}
              >
                <div style={{
                  width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 16, background: style.bg,
                }}>
                  {ICONS[typeKey] || '🔔'}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 3 }}>
                    {n.title}
                    {!n.read && (
                      <span style={{ display: 'inline-block', width: 7, height: 7, borderRadius: '50%', background: 'var(--accent)', marginLeft: 8, verticalAlign: 'middle' }} />
                    )}
                  </div>
                  {n.body && <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.6 }}>{n.body}</div>}
                  <div style={{ fontSize: 11, color: 'var(--text3)', marginTop: 5 }}>{timeAgo}</div>
                </div>
                {!n.read && (
                  <div style={{ fontSize: 12, color: 'var(--accent2)', flexShrink: 0 }}>tap to read</div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Daily summary card */}
      <div className="card" style={{ marginTop: 24, background: 'linear-gradient(135deg, rgba(108,99,255,0.12), rgba(34,201,128,0.06))', border: '1px solid var(--accent)' }}>
        <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 10 }}>📋 Daily Summary</div>
        <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.8 }}>
          FOCUSwin sends you reminders 5 minutes before each task, daily summaries at 9 PM, and motivation alerts when friends complete more tasks than you.
        </div>
        <button
          className="btn btn-secondary btn-sm"
          style={{ marginTop: 14 }}
          onClick={() => notificationsService.requestBrowserPermission().then(ok =>
            ok ? alert('Browser notifications enabled! ✅') : alert('Please allow notifications in your browser settings.')
          )}
        >
          🔔 Enable Browser Notifications
        </button>
      </div>
    </div>
  )
}
