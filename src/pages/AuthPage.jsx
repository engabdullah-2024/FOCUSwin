import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'

export default function AuthPage() {
  const { signIn, signUp } = useAuth()
  const [tab, setTab] = useState('login')
  const [loading, setLoading] = useState(false)

  const [loginForm, setLoginForm] = useState({
    email: '',
    password: '',
  })
  const [signupForm, setSignupForm] = useState({
    fname: '', lname: '', email: '', password: '', occupation: 'Student',
  })

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    await signIn(loginForm)
    setLoading(false)
  }

  const handleSignup = async (e) => {
    e.preventDefault()
    if (!signupForm.fname || !signupForm.email || !signupForm.password) return
    setLoading(true)
    const ok = await signUp(signupForm)
    setLoading(false)
    if (ok && tab !== 'login') setTab('login')
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg)', position: 'relative', overflow: 'hidden',
    }}>
      {/* Background glow */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        background: 'radial-gradient(ellipse at 30% 20%, rgba(108,99,255,0.15) 0%, transparent 60%), radial-gradient(ellipse at 75% 80%, rgba(34,201,128,0.08) 0%, transparent 50%)',
      }} />

      <div className="scale-in" style={{
        background: 'var(--bg2)', border: '1px solid var(--border2)',
        borderRadius: 20, padding: '40px 36px', width: 420, maxWidth: '95vw',
        position: 'relative', zIndex: 1,
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 28 }}>
          <div style={{
            width: 38, height: 38, background: 'var(--accent)', borderRadius: 10,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'var(--font-display)', fontSize: 20, color: '#fff', fontWeight: 700,
          }}>F</div>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 20 }}>
              FOCUS<span style={{ color: 'var(--accent2)' }}>win</span>
            </div>
            <div style={{ fontSize: 12, color: 'var(--text3)' }}>Smart Productivity & Accountability</div>
          </div>
        </div>

        {/* Tabs */}
        <div style={{
          display: 'flex', background: 'var(--bg3)', borderRadius: 8, padding: 4, marginBottom: 26,
        }}>
          {[['login','Sign In'],['signup','Create Account']].map(([id, label]) => (
            <div key={id} onClick={() => setTab(id)} style={{
              flex: 1, padding: '8px 0', textAlign: 'center', borderRadius: 6, cursor: 'pointer',
              fontSize: 14, fontWeight: 500, transition: 'all 0.2s',
              background: tab === id ? 'var(--bg2)' : 'transparent',
              color: tab === id ? 'var(--text)' : 'var(--text2)',
              boxShadow: tab === id ? '0 1px 4px rgba(0,0,0,0.3)' : 'none',
            }}>{label}</div>
          ))}
        </div>

        {/* Login form */}
        {tab === 'login' && (
          <form onSubmit={handleLogin} className="fade-in">
            <div className="form-group">
              <label>Email Address</label>
              <input type="email" value={loginForm.email}
                onChange={e => setLoginForm(f => ({ ...f, email: e.target.value }))}
                placeholder="your@email.com" autoFocus />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input type="password" value={loginForm.password}
                onChange={e => setLoginForm(f => ({ ...f, password: e.target.value }))}
                placeholder="••••••••" />
            </div>
            <button className="btn btn-primary btn-full" type="submit" disabled={loading} style={{ marginTop: 8 }}>
              {loading ? 'Signing in…' : 'Sign In →'}
            </button>
            <div style={{ marginTop: 14, padding: '10px 14px', background: 'var(--bg3)', borderRadius: 8, fontSize: 12, color: 'var(--text3)', lineHeight: 1.6 }}>
              💡 <strong style={{ color: 'var(--text2)' }}>Demo pre-filled</strong> — just click Sign In. Or try <strong>friend@gmail.com</strong> / <strong>password123</strong> for the second account.
            </div>
          </form>
        )}

        {/* Signup form */}
        {tab === 'signup' && (
          <form onSubmit={handleSignup} className="fade-in">
            <div className="form-row">
              <div className="form-group">
                <label>First Name</label>
                <input type="text" value={signupForm.fname}
                  onChange={e => setSignupForm(f => ({ ...f, fname: e.target.value }))}
                  placeholder="Abdiwahid" autoFocus />
              </div>
              <div className="form-group">
                <label>Last Name</label>
                <input type="text" value={signupForm.lname}
                  onChange={e => setSignupForm(f => ({ ...f, lname: e.target.value }))}
                  placeholder="Mohamed" />
              </div>
            </div>
            <div className="form-group">
              <label>Email Address</label>
              <input type="email" value={signupForm.email}
                onChange={e => setSignupForm(f => ({ ...f, email: e.target.value }))}
                placeholder="you@email.com" />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input type="password" value={signupForm.password}
                onChange={e => setSignupForm(f => ({ ...f, password: e.target.value }))}
                placeholder="Create a password" />
            </div>
            <div className="form-group">
              <label>Occupation</label>
              <select value={signupForm.occupation}
                onChange={e => setSignupForm(f => ({ ...f, occupation: e.target.value }))}>
                {['Student','Teacher','Developer','Designer','Entrepreneur','Doctor','Other'].map(o => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </div>
            <button className="btn btn-primary btn-full" type="submit" disabled={loading} style={{ marginTop: 8 }}>
              {loading ? 'Creating account…' : 'Create Account →'}
            </button>
          </form>
        )}

        <div style={{ marginTop: 20, textAlign: 'center', fontSize: 13, color: 'var(--text3)' }}>
          {tab === 'login'
            ? <>Don't have an account? <span style={{ color: 'var(--accent2)', cursor: 'pointer' }} onClick={() => setTab('signup')}>Sign up →</span></>
            : <>Already have an account? <span style={{ color: 'var(--accent2)', cursor: 'pointer' }} onClick={() => setTab('login')}>Sign in →</span></>
          }
        </div>
      </div>
    </div>
  )
}
