import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Landing() {
  const [mode, setMode] = useState('home') // 'home' | 'login' | 'register'
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login, register } = useAuth()
  const navigate = useNavigate()

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (mode === 'login') {
        await login(form.email, form.password)
      } else {
        if (!form.name) { setError('Name is required'); setLoading(false); return }
        await register(form.name, form.email, form.password)
      }
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.detail || 'Something went wrong. Is the backend running?')
    } finally {
      setLoading(false)
    }
  }

  const demoLogin = async () => {
    setLoading(true)
    setError('')
    try {
      await login('raja@snuc.edu', 'demo123')
      navigate('/dashboard')
    } catch {
      setError('Is the backend server running? Start it with: uvicorn main:app --reload')
    } finally {
      setLoading(false)
    }
  }

  if (mode !== 'home') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="card" style={{ border: '1px solid rgba(0,229,204,0.2)' }}>
            <div className="text-center mb-6">
              <div className="text-4xl mb-2">⚡</div>
              <h2 className="text-2xl font-head font-800 text-white">
                {mode === 'login' ? 'Welcome back' : 'Join LIFE'}
              </h2>
              <p className="text-white/50 text-sm mt-1">
                {mode === 'login' ? 'Sign in to your squad' : 'Start your accountability journey'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <div>
                  <label className="text-xs text-white/50 font-semibold uppercase tracking-wide mb-1.5 block">Full Name</label>
                  <input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Raja Subramaniam" required />
                </div>
              )}
              <div>
                <label className="text-xs text-white/50 font-semibold uppercase tracking-wide mb-1.5 block">Email</label>
                <input type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="you@snuc.edu" required />
              </div>
              <div>
                <label className="text-xs text-white/50 font-semibold uppercase tracking-wide mb-1.5 block">Password</label>
                <input type="password" value={form.password} onChange={e => set('password', e.target.value)} placeholder="••••••••" required />
              </div>
              {error && (
                <div className="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-400 text-sm">{error}</div>
              )}
              <button type="submit" className="btn-primary w-full justify-center" disabled={loading}>
                {loading ? '⏳ Loading...' : mode === 'login' ? '🚀 Sign In' : '✨ Create Account'}
              </button>
            </form>

            <div className="mt-4 pt-4 border-t border-white/8 text-center text-sm text-white/40">
              {mode === 'login' ? "Don't have an account?" : 'Already have an account?'}
              {' '}
              <button className="text-accent font-semibold" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError('') }}>
                {mode === 'login' ? 'Register' : 'Sign in'}
              </button>
            </div>
            <button onClick={() => { setMode('home'); setError('') }} className="mt-3 w-full text-center text-xs text-white/30 hover:text-white/50 transition-colors">
              ← Back to home
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* HERO */}
      <div className="flex-1 flex flex-col items-center justify-center text-center px-6 py-24">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-accent/25 bg-accent/10 text-accent text-xs font-bold uppercase tracking-widest mb-8">
          🏆 SNUC Hacks '26 · Social Tech Track
        </div>
        <h1 className="font-head font-800 text-6xl md:text-7xl text-white leading-tight mb-4">
          Stop logging habits.<br />
          <span className="text-accent">Start living them.</span>
        </h1>
        <p className="text-white/50 text-lg max-w-lg mb-10 leading-relaxed">
          LIFE is a zero-trust, group-first habit OS. AI verifies your check-ins. Your squad holds you accountable. Real rewards keep you showing up.
        </p>
        <div className="flex gap-4 flex-wrap justify-center">
          <button className="btn-primary text-base px-8 py-3" onClick={() => setMode('register')}>✨ Get Started →</button>
          <button className="btn-outline text-base px-8 py-3" onClick={() => setMode('login')}>Sign In</button>
        </div>
        <button onClick={demoLogin} disabled={loading} className="mt-4 text-sm text-white/30 hover:text-accent transition-colors">
          {loading ? '⏳ Loading...' : '⚡ Quick demo — login as Raja S'}
        </button>
        {error && <div className="mt-4 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-400 text-sm max-w-sm">{error}</div>}
      </div>

      {/* FEATURES */}
      <div className="px-6 pb-24 max-w-5xl mx-auto w-full">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: '🤖', title: 'AI-Gated Check-ins', desc: 'Gemini Vision verifies your gym photo. LeetCode auto-syncs via GraphQL. No faking.' },
            { icon: '⚖️', title: 'Peer Jury System', desc: 'Borderline check-ins go to 3 anonymous squad members. Social accountability at its best.' },
            { icon: '🎁', title: 'Real Rewards', desc: 'MuscleBlaze, AWS Credits, GitHub Copilot, Audible — unlocked by real streaks.' },
          ].map(f => (
            <div key={f.title} className="card hover:border-accent/25 transition-colors">
              <div className="text-3xl mb-3">{f.icon}</div>
              <h3 className="font-head font-700 text-lg text-white mb-2">{f.title}</h3>
              <p className="text-white/50 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
