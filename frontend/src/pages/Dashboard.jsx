import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts'

const TIERS = [
  { id:1, name:'Rookie', emoji:'🌱', min:0 },
  { id:2, name:'Grind', emoji:'⚡', min:1000 },
  { id:3, name:'Elite', emoji:'💎', min:5000 },
  { id:4, name:'Legend', emoji:'👑', min:10000 },
]

function getTier(pts) {
  return [...TIERS].reverse().find(t => pts >= t.min) || TIERS[0]
}

const SQUAD = [
  { name:'Arjun M', inits:'AM', color:'#9b59b6', streak:28, pts:4820, gymToday:true, lcToday:true },
  { name:'Priya K', inits:'PK', color:'#3498db', streak:21, pts:3950, gymToday:false, lcToday:true },
  { name:'Sneha V', inits:'SV', color:'#e91e8c', streak:9, pts:2790, gymToday:true, lcToday:false },
  { name:'Dev A', inits:'DA', color:'#2ecc71', streak:5, pts:1840, gymToday:false, lcToday:true },
]

export default function Dashboard() {
  const { user, refreshUser, API } = useAuth()
  const [habits, setHabits] = useState(null)
  const [analytics, setAnalytics] = useState(null)
  const [syncLoading, setSyncLoading] = useState(false)
  const tier = getTier(user?.points || 0)
  const nextTier = TIERS.find(t => t.id === tier.id + 1)
  const xpPct = nextTier ? Math.min(100, Math.round((user.points - tier.min) / (nextTier.min - tier.min) * 100)) : 100

  useEffect(() => {
    if (!user) return
    axios.get(`${API}/habits/user/${user.id}`).then(r => setHabits(r.data)).catch(() => {})
    axios.get(`${API}/analytics/user/${user.id}`).then(r => setAnalytics(r.data)).catch(() => {})
  }, [user])

  const syncLeetcode = async () => {
    setSyncLoading(true)
    try {
      const r = await axios.get(`${API}/verify/leetcode/raja?user_id=${user.id}`)
      alert(`✅ ${r.data.problem} — ${r.data.runtime} · +${r.data.points_earned} pts!`)
      refreshUser()
      const h = await axios.get(`${API}/habits/user/${user.id}`)
      setHabits(h.data)
    } finally { setSyncLoading(false) }
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* USER HERO */}
      <div className="rounded-2xl p-6 mb-6 flex items-center gap-6 flex-wrap" style={{
        background: 'linear-gradient(135deg,rgba(0,229,204,0.08),rgba(155,89,182,0.05))',
        border: '1px solid rgba(0,229,204,0.2)'
      }}>
        <div className="w-16 h-16 rounded-full flex items-center justify-center text-xl font-bold text-dark flex-shrink-0"
          style={{ background: 'linear-gradient(135deg,#00e5cc,#9b59b6)' }}>
          {user?.name?.slice(0,2).toUpperCase()}
        </div>
        <div className="flex-1">
          <h2 className="text-2xl font-head font-800 text-white mb-2">{user?.name} <span className="text-yellow-400">🔥 {user?.streak || 14}d streak</span></h2>
          <div className="flex items-center gap-3 flex-wrap mb-3">
            <span className={tier.id === 1 ? 'tier-rookie' : tier.id === 2 ? 'tier-grind' : tier.id === 3 ? 'tier-elite' : 'tier-legend'}>
              {tier.emoji} {tier.name}
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 text-sm font-bold">
              💰 {user?.points?.toLocaleString()} pts
            </span>
            <span className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white/60 text-sm">
              🎟️ {user?.streak_tickets || 0} streak tickets
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-white/40 whitespace-nowrap">{tier.emoji} → {nextTier?.emoji}</span>
            <div className="flex-1 h-2 rounded-full bg-white/8 overflow-hidden">
              <div className="h-full rounded-full bg-gradient-to-r from-accent to-purple-400 transition-all duration-1000"
                style={{ width: `${xpPct}%` }} />
            </div>
            <span className="text-xs text-white/40">{xpPct}%</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT: HABITS + ANALYTICS */}
        <div className="lg:col-span-2 space-y-6">
          {/* LC AUTO-SYNC BANNER */}
          <div className="rounded-xl p-4 flex items-center justify-between gap-4 flex-wrap"
            style={{ background: 'linear-gradient(135deg,rgba(0,229,204,0.06),rgba(52,152,219,0.04))', border: '1px solid rgba(0,229,204,0.2)' }}>
            <div>
              <div className="text-xs text-white/40 mb-1 flex items-center gap-2">
                💻 LeetCode
                <span className="px-2 py-0.5 bg-accent/20 text-accent text-xs font-bold rounded-full border border-accent/30">⚡ AUTOMATIC</span>
              </div>
              <div className="font-bold text-white">{habits?.leetcode?.last_problem || 'Two Sum (Easy)'}</div>
              <div className="text-xs text-white/40 mt-0.5">Streak: {habits?.leetcode?.streak || 22} days · auto-verified midnight</div>
              <div className="verdict-pass mt-2">✅ Today's submission detected</div>
            </div>
            <button className="btn-outline btn-sm" onClick={syncLeetcode} disabled={syncLoading}>
              {syncLoading ? '⏳ Syncing...' : '🔄 Force Sync'}
            </button>
          </div>

          {/* HABIT CARDS */}
          <div>
            <h3 className="font-head font-700 text-lg mb-4">Today's Habit Tracks — March 26, 2026</h3>
            <div className="grid grid-cols-2 gap-4">
              {[
                { key:'gym', icon:'🏋️', label:'Gym Session', streak:habits?.gym?.streak||14, done:habits?.gym?.today, color:'#ff8c5c', link:'/habits?track=gym' },
                { key:'leetcode', icon:'💻', label:'LeetCode', streak:habits?.leetcode?.streak||22, done:habits?.leetcode?.today||true, color:'#00e5cc', link:'/habits?track=lc' },
                { key:'study', icon:'📚', label:'Self-Study', streak:habits?.study?.streak||7, done:habits?.study?.today, color:'#9b59b6', link:'/habits?track=study' },
                { key:'custom', icon:'🏃', label:'Morning Run', streak:habits?.custom?.streak||3, done:habits?.custom?.today, color:'#2ecc71', link:'/habits?track=custom' },
              ].map(h => (
                <Link key={h.key} to={h.link}
                  className="block rounded-2xl p-5 border transition-all hover:-translate-y-1 hover:shadow-lg"
                  style={{ background:'#13131f', borderColor: h.done ? 'rgba(46,204,113,0.3)' : 'rgba(255,255,255,0.08)' }}>
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl mb-3"
                    style={{ background:`${h.color}20`, border:`1px solid ${h.color}30` }}>
                    {h.icon}
                  </div>
                  <div className="font-bold text-white mb-1">{h.label}</div>
                  <div className="text-xs text-white/40 mb-3">🔥 {h.streak}-day streak</div>
                  <div className={h.done ? 'verdict-pass text-xs' : 'verdict-jury text-xs'}>
                    {h.done ? '✅ Verified' : '⏳ Pending'}
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* ANALYTICS CHART */}
          {analytics?.chart && (
            <div className="card">
              <h3 className="font-head font-700 text-lg mb-4">📊 7-Day Completion Rate</h3>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={analytics.chart}>
                  <XAxis dataKey="day" stroke="#ffffff30" tick={{ fill:'#ffffff40', fontSize:12 }} />
                  <YAxis stroke="#ffffff30" tick={{ fill:'#ffffff40', fontSize:12 }} domain={[0,100]} unit="%" />
                  <Tooltip contentStyle={{ background:'#13131f', border:'1px solid rgba(255,255,255,0.1)', borderRadius:8, color:'#fff' }} />
                  <Legend />
                  <Line type="monotone" dataKey="gym" stroke="#ff8c5c" strokeWidth={2} dot={false} name="Gym" />
                  <Line type="monotone" dataKey="leetcode" stroke="#00e5cc" strokeWidth={2} dot={false} name="LeetCode" />
                  <Line type="monotone" dataKey="study" stroke="#9b59b6" strokeWidth={2} dot={false} name="Study" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* QUICK ACTIONS */}
          <div className="flex gap-3 flex-wrap">
            <Link to="/habits?track=gym" className="btn-primary">🏋️ Log Gym</Link>
            <Link to="/habits?track=study" className="btn-outline">📚 Start Quiz</Link>
            <Link to="/community" className="btn-outline">⚖️ Jury Duty</Link>
            <Link to="/rewards" className="btn-outline">🎁 Rewards</Link>
          </div>
        </div>

        {/* RIGHT: SQUAD FEED */}
        <div className="space-y-4">
          <div className="card">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <h3 className="font-head font-700">Squad Live Feed</h3>
            </div>
            {SQUAD.map(m => (
              <div key={m.name} className="flex items-center gap-3 py-2.5 border-b border-white/8 last:border-0">
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                  style={{ background: m.color }}>
                  {m.inits}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-white">{m.name}</div>
                  <div className="text-xs text-white/40">
                    {m.gymToday ? '🏋️✓' : '🏋️✗'} {m.lcToday ? '💻✓' : '💻✗'} · 🔥{m.streak}d
                  </div>
                </div>
                <div className="text-xs text-yellow-400 font-bold">{m.pts.toLocaleString()}</div>
              </div>
            ))}
          </div>

          <div className="card">
            <h3 className="font-head font-700 mb-3">📊 Squad Today</h3>
            <div className="space-y-2.5 text-sm">
              {[
                ['🏋️ Gym Check-ins', '2/5'],
                ['💻 LeetCode Solves', '3/5'],
                ['⚖️ Jury Votes', '7 cast'],
                ['🔥 Avg Streak', '15.4 days'],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between">
                  <span className="text-white/50">{k}</span>
                  <span className="font-bold text-white">{v}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl p-4 text-center" style={{ background:'rgba(255,71,87,0.06)', border:'1px solid rgba(255,71,87,0.2)' }}>
            <h4 className="text-red-400 font-bold text-sm mb-1">🚨 Emergency Halt</h4>
            <p className="text-xs text-white/40 mb-3">Request pause — needs 3 squad votes</p>
            <button className="btn-danger text-xs px-3 py-2">Request Halt</button>
          </div>
        </div>
      </div>
    </div>
  )
}
