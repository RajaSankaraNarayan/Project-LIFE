import { useState, useEffect } from 'react'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'

export default function Community() {
  const [tab, setTab] = useState('leaderboard')
  const { user, API } = useAuth()
  const [board, setBoard] = useState([])
  const [jury, setJury] = useState([])
  const [voted, setVoted] = useState([])
  const [vent, setVent] = useState('')
  const [vents, setVents] = useState([
    { id:1, text:"Week 3 slump is real but won't give up. Jury passed me, feels good 🙏", time:'12min ago', likes:4, anon:'Anon #31' },
    { id:2, text:"Failed gym verification 3 days straight lol. At least LC streak is intact.", time:'34min ago', likes:7, anon:'Anon #18' },
  ])

  useEffect(() => {
    axios.get(`${API}/community/leaderboard`).then(r => setBoard(r.data)).catch(() => {})
    axios.get(`${API}/community/jury`).then(r => setJury(r.data)).catch(() => {})
  }, [])

  const vote = async (id, v) => {
    try {
      await axios.post(`${API}/community/jury/vote`, { jury_id: id, vote: v, user_id: user.id })
      setVoted(p => [...p, id])
      setJury(prev => prev.map(j => j.id === id ? { ...j, [v==='pass'?'pass_votes':'fail_votes']: j[v==='pass'?'pass_votes':'fail_votes']+1 } : j))
      alert('✅ Vote cast! +50 pts + 1 Streak Ticket 🎟️')
    } catch { alert('Vote failed') }
  }

  const postVent = () => {
    if (!vent.trim()) return
    setVents(p => [{ id: Date.now(), text: vent, time:'just now', likes:0, anon:'Anon #' + Math.floor(Math.random()*90+10) }, ...p])
    setVent('')
  }

  const TABS = [
    { id:'leaderboard', label:'🏆 Leaderboard' },
    { id:'jury', label:'⚖️ Jury Duty' },
    { id:'vent', label:'💭 Vent Wall' },
  ]

  const TIER_CLS = { 1:'tier-rookie', 2:'tier-grind', 3:'tier-elite', 4:'tier-legend' }
  const TIER_NAME = { 1:['🌱','Rookie'], 2:['⚡','Grind'], 3:['💎','Elite'], 4:['👑','Legend'] }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-head font-800 mb-1">Community</h2>
        <p className="text-white/50 text-sm">Your squad, their accountability, your collective pressure.</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-xl bg-white/5 border border-white/8 mb-6 w-fit">
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all ${tab === t.id ? 'bg-accent text-dark' : 'text-white/50 hover:text-white'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* LEADERBOARD */}
      {tab === 'leaderboard' && (
        <div className="card">
          <div className="space-y-2">
            {(board.length ? board : [
              { rank:1, name:'Arjun M', initials:'AM', color:'#9b59b6', points:4820, streak:28, tier:3 },
              { rank:2, name:'Priya K', initials:'PK', color:'#3498db', points:3950, streak:21, tier:3 },
              { rank:3, name:'Raja S',  initials:'RS', color:'#00e5cc', points:3420, streak:14, tier:2 },
              { rank:4, name:'Sneha V', initials:'SV', color:'#e91e8c', points:2790, streak:9, tier:2 },
              { rank:5, name:'Dev A',   initials:'DA', color:'#2ecc71', points:1840, streak:5, tier:1 },
            ]).map(u => (
              <div key={u.rank} className={`flex items-center gap-4 p-3 rounded-xl transition-colors ${u.name === user?.name ? 'bg-accent/8 border border-accent/20' : 'hover:bg-white/3'}`}>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold flex-shrink-0 ${u.rank === 1 ? 'bg-yellow-500/20 text-yellow-400' : u.rank === 2 ? 'bg-white/10 text-white/70' : u.rank === 3 ? 'bg-orange-500/20 text-orange-400' : 'bg-white/5 text-white/40'}`}>
                  {u.rank <= 3 ? ['🥇','🥈','🥉'][u.rank-1] : u.rank}
                </div>
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0" style={{ background: u.color }}>
                  {u.initials || u.name?.slice(0,2).toUpperCase()}
                </div>
                <div className="flex-1">
                  <div className="font-semibold text-sm text-white">{u.name} {u.name === user?.name && <span className="text-accent text-xs">(you)</span>}</div>
                  <div className="text-xs text-white/40">🔥 {u.streak}d streak</div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-yellow-400 text-sm">{u.points?.toLocaleString()} pts</div>
                  <span className={TIER_CLS[u.tier] || 'tier-rookie'} style={{ fontSize:'0.65rem' }}>
                    {(TIER_NAME[u.tier]||['🌱','Rookie']).join(' ')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* JURY DUTY */}
      {tab === 'jury' && (
        <div className="space-y-4">
          <div className="rounded-xl p-4 flex items-center gap-3" style={{ background:'rgba(245,200,66,0.06)', border:'1px solid rgba(245,200,66,0.2)' }}>
            <div className="text-2xl">⚖️</div>
            <div>
              <div className="font-bold text-yellow-400 text-sm">Jury Duty Active</div>
              <div className="text-xs text-white/50">Vote on each case. Each vote = +50 pts + 1 Streak Ticket 🎟️</div>
            </div>
          </div>
          {jury.filter(j => !j.resolved).map(j => (
            <div key={j.id} className="card">
              <div className="flex items-start gap-4 mb-4">
                <div className="text-3xl">{j.img}</div>
                <div className="flex-1">
                  <div className="font-bold text-white">{j.user} submitted for {j.track} verification</div>
                  <div className="text-sm text-white/50 mt-1">AI confidence: {j.confidence}% — borderline, needs peer review</div>
                </div>
              </div>
              {/* Confidence bar */}
              <div className="mb-4">
                <div className="flex justify-between text-xs mb-1.5 text-white/50">
                  <span>AI Confidence</span><span>{j.confidence}%</span>
                </div>
                <div className="h-2 rounded-full bg-white/8 overflow-hidden">
                  <div className="h-full rounded-full bg-yellow-400/70" style={{ width:`${j.confidence}%` }} />
                </div>
              </div>
              {/* Vote tally */}
              <div className="flex gap-2 mb-4 text-xs text-white/40">
                <span>👍 {j.pass_votes}</span>
                <span>👎 {j.fail_votes}</span>
                <span>· {j.total} votes needed</span>
              </div>
              {voted.includes(j.id)
                ? <div className="verdict-jury">✅ Your vote submitted. Awaiting remaining {j.total - j.pass_votes - j.fail_votes} votes.</div>
                : <div className="flex gap-3">
                    <button className="btn-primary" onClick={() => vote(j.id, 'pass')}>✅ Pass — Legit</button>
                    <button className="btn-danger" onClick={() => vote(j.id, 'fail')}>❌ Fail — Fake</button>
                  </div>
              }
            </div>
          ))}
          {jury.filter(j=>!j.resolved).length === 0 && (
            <div className="card text-center py-12">
              <div className="text-4xl mb-3">✅</div>
              <div className="font-bold text-green-400">All cases resolved!</div>
              <div className="text-sm text-white/40 mt-1">Check back later for new submissions.</div>
            </div>
          )}
        </div>
      )}

      {/* VENT WALL */}
      {tab === 'vent' && (
        <div className="space-y-4">
          <div className="card">
            <h3 className="font-head font-700 mb-3">Post Anonymously</h3>
            <textarea rows={3} value={vent} onChange={e => setVent(e.target.value)} placeholder="Vent, celebrate, or motivate. It's anonymous. 100% no judgment." className="resize-none mb-3" />
            <button className="btn-primary" onClick={postVent} disabled={!vent.trim()}>💭 Post Anonymously</button>
          </div>
          {vents.map(v => (
            <div key={v.id} className="card">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center text-xs text-white/60 font-bold">?</div>
                <span className="text-xs text-white/40">{v.anon} · {v.time}</span>
              </div>
              <p className="text-sm text-white/80 leading-relaxed">{v.text}</p>
              <div className="flex items-center gap-2 mt-3 text-xs text-white/30">
                <button onClick={() => setVents(p => p.map(x => x.id===v.id ? {...x,likes:x.likes+1} : x))} className="hover:text-accent transition-colors">❤️ {v.likes}</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
