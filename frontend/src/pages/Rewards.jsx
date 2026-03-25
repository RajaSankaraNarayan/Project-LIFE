import { useState, useEffect } from 'react'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'

const TIERS = { 1: '🌱 Rookie', 2: '⚡ Grind', 3: '💎 Elite', 4: '👑 Legend' }
const TIER_REQ = { 1: 'Rookie', 2: 'Grind', 3: 'Elite', 4: 'Legend' }

function RewardCard({ r, onRedeem }) {
  const [loading, setLoading] = useState(false)
  const [coupon, setCoupon] = useState(null)

  const redeem = async () => {
    setLoading(true)
    try {
      const res = await onRedeem(r.id)
      setCoupon(res)
    } catch (e) {
      alert(e.response?.data?.detail || 'Cannot redeem: ' + (e.message))
    } finally { setLoading(false) }
  }

  const trackColors = { sports:'#ff8c5c', study:'#00e5cc', selfhelp:'#9b59b6' }
  const trackBg = { sports:'rgba(255,140,92,0.08)', study:'rgba(0,229,204,0.06)', selfhelp:'rgba(155,89,182,0.08)' }
  const trackBorder = { sports:'rgba(255,140,92,0.2)', study:'rgba(0,229,204,0.2)', selfhelp:'rgba(155,89,182,0.2)' }
  const trackLabel = { sports:'🏋️ Sports', study:'💻 Study', selfhelp:'📖 Self-Help' }

  return (
    <div className="relative rounded-2xl p-5 border flex flex-col transition-all"
      style={{ background: r.unlocked ? trackBg[r.track] : '#13131f', borderColor: r.unlocked && !r.redeemed ? trackBorder[r.track] : 'rgba(255,255,255,0.06)', opacity: r.unlocked ? 1 : 0.65 }}>

      {/* TRACK TAG */}
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold mb-3 w-fit"
        style={{ background: `${trackColors[r.track]}18`, color: trackColors[r.track], border: `1px solid ${trackColors[r.track]}30` }}>
        {trackLabel[r.track]}
      </span>

      <div className="text-3xl mb-2">{r.emoji}</div>
      <div className="text-xs text-white/40 mb-1">{r.brand}</div>
      <div className="font-bold text-white text-sm leading-snug mb-2">{r.title}</div>

      <div className="mt-auto pt-3 space-y-2">
        {r.pts_cost > 0 && <div className="text-xs text-yellow-400 font-bold">💰 {r.pts_cost.toLocaleString()} pts</div>}
        {r.streak_req > 0 && <div className="text-xs text-white/40">🔥 {r.streak_req}-day streak required</div>}
        {r.tier_req > 1 && <div className="text-xs text-white/40">🔓 {TIERS[r.tier_req]} tier required</div>}

        {coupon ? (
          <div className="rounded-xl border p-3 text-center mt-2" style={{ background:'rgba(0,229,204,0.06)', borderColor:'rgba(0,229,204,0.3)' }}>
            <div className="font-head font-800 text-xl text-accent tracking-widest">{coupon.coupon}</div>
            <div className="text-xs text-white/40 mt-1">{coupon.expiry}</div>
          </div>
        ) : r.redeemed ? (
          <div className="text-xs text-green-400 font-semibold">✅ Already redeemed</div>
        ) : r.unlocked ? (
          <button className="btn-gold w-full justify-center mt-2" onClick={redeem} disabled={loading}>
            {loading ? '⏳...' : '🎁 Redeem'}
          </button>
        ) : (
          <div className="text-xs text-white/25 font-medium">🔒 Locked</div>
        )}
      </div>
    </div>
  )
}

export default function Rewards() {
  const { user, refreshUser, API } = useAuth()
  const [rewards, setRewards] = useState([])
  const [filter, setFilter] = useState('all')
  const [analytics, setAnalytics] = useState(null)

  const TIERS_LIST = [
    { id:1, name:'Rookie', emoji:'🌱', min:0 },
    { id:2, name:'Grind', emoji:'⚡', min:1000 },
    { id:3, name:'Elite', emoji:'💎', min:5000 },
    { id:4, name:'Legend', emoji:'👑', min:10000 },
  ]
  const currentTier = [...TIERS_LIST].reverse().find(t => (user?.points||0) >= t.min) || TIERS_LIST[0]
  const nextTier = TIERS_LIST.find(t => t.id === currentTier.id + 1)
  const xpPct = nextTier ? Math.min(100, Math.round(((user?.points||0) - currentTier.min) / (nextTier.min - currentTier.min) * 100)) : 100

  useEffect(() => {
    if (!user) return
    axios.get(`${API}/rewards/?user_id=${user.id}`).then(r => setRewards(r.data)).catch(() => {})
    axios.get(`${API}/analytics/user/${user.id}`).then(r => setAnalytics(r.data)).catch(() => {})
  }, [user])

  const handleRedeem = async (rewardId) => {
    const r = await axios.post(`${API}/rewards/redeem`, { reward_id: rewardId, user_id: user.id })
    await refreshUser()
    const rew = await axios.get(`${API}/rewards/?user_id=${user.id}`)
    setRewards(rew.data)
    return r.data
  }

  const filtered = filter === 'all' ? rewards : rewards.filter(r => r.track === filter)

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* HERO */}
      <div className="rounded-2xl p-6 mb-6 flex flex-wrap items-center justify-between gap-4"
        style={{ background:'linear-gradient(135deg,rgba(245,200,66,0.08),rgba(155,89,182,0.05))', border:'1px solid rgba(245,200,66,0.2)' }}>
        <div>
          <h2 className="text-2xl font-head font-800 mb-1">🎁 Rewards Store</h2>
          <p className="text-white/50 text-sm">Real rewards unlocked by real streaks. No grinding — just showing up.</p>
        </div>
        <div className="text-right">
          <div className="text-xs text-white/40 mb-1">Your balance</div>
          <div className="font-head font-800 text-3xl text-yellow-400">💰 {user?.points?.toLocaleString()}</div>
          <span className={currentTier.id===1?'tier-rookie':currentTier.id===2?'tier-grind':currentTier.id===3?'tier-elite':'tier-legend'} style={{marginTop:4,display:'inline-flex'}}>
            {currentTier.emoji} {currentTier.name}
          </span>
        </div>
      </div>

      {/* TIER ROAD */}
      <div className="card mb-6">
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-head font-700">Tier Journey</h3>
          {nextTier && <span className="text-xs text-white/40">{(nextTier.min - (user?.points||0)).toLocaleString()} pts to {nextTier.emoji} {nextTier.name}</span>}
        </div>
        <div className="h-2 rounded-full bg-white/8 overflow-hidden mb-4">
          <div className="h-full rounded-full bg-gradient-to-r from-accent to-purple-400 transition-all duration-1000" style={{ width:`${xpPct}%` }} />
        </div>
        <div className="flex justify-between relative">
          <div className="absolute top-4 left-0 right-0 h-px bg-white/8" />
          {TIERS_LIST.map(t => (
            <div key={t.id} className="flex flex-col items-center gap-1.5 z-10">
              <div className={`w-9 h-9 rounded-full flex items-center justify-center text-lg border-2 transition-all ${
                currentTier.id >= t.id ? 'border-accent bg-accent/10' : 'border-white/15 bg-dark'
              }`}>{t.emoji}</div>
              <div className={`text-xs font-bold ${currentTier.id === t.id ? 'text-yellow-400' : currentTier.id > t.id ? 'text-accent' : 'text-white/30'}`}>{t.name}</div>
              <div className="text-xs text-white/25">{t.min.toLocaleString()}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ANALYTICS BAR CHART */}
      {analytics?.chart && (
        <div className="card mb-6">
          <h3 className="font-head font-700 mb-4">📊 Weekly Habit Consistency</h3>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={analytics.chart} barCategoryGap="30%">
              <XAxis dataKey="day" stroke="#ffffff20" tick={{ fill:'#ffffff40', fontSize:11 }} />
              <YAxis stroke="#ffffff20" tick={{ fill:'#ffffff40', fontSize:11 }} domain={[0,100]} unit="%" width={35} />
              <Tooltip contentStyle={{ background:'#13131f', border:'1px solid rgba(255,255,255,0.1)', borderRadius:8, color:'#fff' }} />
              <Bar dataKey="gym" name="Gym" radius={[4,4,0,0]}>
                {analytics.chart.map((_, i) => <Cell key={i} fill={_ .gym ? '#ff8c5c' : '#ff8c5c40'} />)}
              </Bar>
              <Bar dataKey="leetcode" name="LeetCode" fill="#00e5cc" radius={[4,4,0,0]} />
              <Bar dataKey="study" name="Study" fill="#9b59b6" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* FILTERS */}
      <div className="flex gap-2 flex-wrap mb-6">
        {[['all','All Rewards'],['sports','🏋️ Sports'],['study','💻 Study'],['selfhelp','📖 Self-Help']].map(([v,l]) => (
          <button key={v} onClick={() => setFilter(v)}
            className={`px-4 py-2 rounded-xl border text-sm font-semibold transition-all ${filter===v ? 'bg-accent text-dark border-accent' : 'border-white/15 text-white/60 hover:border-white/30 hover:text-white'}`}>
            {l}
          </button>
        ))}
      </div>

      {/* REWARDS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map(r => (
          <RewardCard key={r.id} r={r} onRedeem={handleRedeem} />
        ))}
        {filtered.length === 0 && (
          <div className="col-span-3 text-center py-12 text-white/30">No rewards in this category.</div>
        )}
      </div>
    </div>
  )
}
