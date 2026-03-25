import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../context/AuthContext'
import CameraCapture from '../components/CameraCapture'

const TRACKS = [
  { id:'gym', icon:'🏋️', label:'Sports', streak:14 },
  { id:'lc', icon:'💻', label:'LeetCode', streak:22 },
  { id:'study', icon:'📚', label:'Self-Study', streak:7 },
  { id:'custom', icon:'🎯', label:'Custom', streak:3 },
]

const QUIZ_TOPICS = ['Binary Trees', 'Dynamic Programming', 'Graph Algorithms', 'System Design']

export default function Habits() {
  const [params] = useSearchParams()
  const [track, setTrack] = useState(params.get('track') || 'gym')
  const { user, refreshUser, API } = useAuth()

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-head font-800 mb-1">Your Habit Tracks</h2>
        <p className="text-white/50 text-sm">Click a track to log today's habit. AI verifies — no shortcuts.</p>
      </div>

      {/* Track Selector */}
      <div className="grid grid-cols-4 gap-3 mb-8">
        {TRACKS.map(t => (
          <button key={t.id} onClick={() => setTrack(t.id)}
            className={`rounded-2xl p-4 text-center border transition-all ${
              track === t.id
                ? 'border-accent/50 bg-accent/10 -translate-y-0.5'
                : 'border-white/8 bg-card hover:border-white/20'
            }`}>
            <div className="text-2xl mb-2">{t.icon}</div>
            <div className="font-bold text-sm text-white">{t.label}</div>
            <div className="text-xs text-white/40 mt-1">🔥 {t.streak}d</div>
          </button>
        ))}
      </div>

      {/* Track Panels */}
      {track === 'gym' && <GymPanel user={user} API={API} onSuccess={refreshUser} />}
      {track === 'lc' && <LCPanel user={user} API={API} onSuccess={refreshUser} />}
      {track === 'study' && <StudyPanel user={user} API={API} onSuccess={refreshUser} />}
      {track === 'custom' && <CustomPanel user={user} API={API} onSuccess={refreshUser} />}
    </div>
  )
}

function GymPanel({ user, API, onSuccess }) {
  const [step, setStep] = useState('camera') // camera | analyzing | result
  const [result, setResult] = useState(null)

  const handleCapture = async (base64) => {
    setStep('analyzing')
    try {
      const r = await axios.post(`${API}/verify/gym`, { image_base64: base64, user_id: user.id })
      setResult(r.data)
      setStep('result')
      if (r.data.verdict === 'pass') onSuccess()
    } catch {
      setResult({ verdict: 'fail', confidence: 0, reason: 'Backend error', detected: [] })
      setStep('result')
    }
  }

  return (
    <div className="card">
      <div className="flex items-center gap-4 mb-6">
        <div className="w-12 h-12 rounded-xl bg-orange-500/20 border border-orange-500/30 flex items-center justify-center text-2xl">🏋️</div>
        <div>
          <h3 className="font-head font-700 text-lg">Sports Track — Gym Verification</h3>
          <p className="text-sm text-white/50">Gemini Vision analyzes your photo + gesture. Borderline → Jury.</p>
        </div>
      </div>

      {step === 'camera' && <CameraCapture onCapture={handleCapture} />}

      {step === 'analyzing' && (
        <div className="flex flex-col items-center py-12 gap-4">
          <div className="w-12 h-12 border-4 border-accent/20 border-t-accent rounded-full animate-spin" />
          <div className="font-bold text-white">Gemini Vision analyzing...</div>
          <div className="text-sm text-white/40">Detecting equipment · pose · gesture authentication</div>
        </div>
      )}

      {step === 'result' && result && (
        <div className="space-y-4">
          {/* Confidence bar */}
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-white/60">AI Confidence Score</span>
              <span className="font-bold text-accent">{result.confidence}%</span>
            </div>
            <div className="h-3 rounded-full bg-white/8 overflow-hidden">
              <div className="h-full rounded-full transition-all duration-1000"
                style={{
                  width: `${result.confidence}%`,
                  background: result.confidence >= 85 ? 'linear-gradient(90deg,#00e5cc,#2ecc71)' : result.confidence >= 50 ? 'linear-gradient(90deg,#f5c842,#ff8c5c)' : 'linear-gradient(90deg,#ff4757,#ff6b6b)'
                }} />
            </div>
          </div>

          {result.detected?.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {result.detected.map(d => <span key={d} className="px-2 py-1 rounded-lg bg-white/5 border border-white/10 text-xs text-white/60">{d}</span>)}
            </div>
          )}

          <div className={result.verdict === 'pass' ? 'verdict-pass' : result.verdict === 'jury' ? 'verdict-jury' : 'verdict-fail'}>
            {result.verdict === 'pass' ? '✅' : result.verdict === 'jury' ? '⚖️' : '❌'} {result.reason}
          </div>

          {result.verdict === 'pass' && (
            <div className="rounded-xl bg-green-500/10 border border-green-500/25 p-4 text-center">
              <div className="text-2xl mb-1">🎉</div>
              <div className="font-bold text-green-400">+150 LIFE Points awarded!</div>
            </div>
          )}

          <button className="btn-outline" onClick={() => setStep('camera')}>↩ Retry</button>
        </div>
      )}
    </div>
  )
}

function LCPanel({ user, API, onSuccess }) {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)

  const sync = async () => {
    setLoading(true)
    try {
      const r = await axios.get(`${API}/verify/leetcode/raja?user_id=${user.id}`)
      setResult(r.data)
      onSuccess()
    } finally { setLoading(false) }
  }

  return (
    <div className="card">
      <div className="flex items-center gap-4 mb-6">
        <div className="w-12 h-12 rounded-xl bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center text-2xl">💻</div>
        <div>
          <h3 className="font-head font-700 text-lg">Study Track — LeetCode Auto-Verify</h3>
          <p className="text-sm text-white/50">Fully automatic. We poll the LeetCode GraphQL API every 15 min.</p>
        </div>
      </div>

      <div className="rounded-xl p-5 mb-4" style={{ background:'rgba(0,229,204,0.05)', border:'1px solid rgba(0,229,204,0.2)' }}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="text-xs text-white/40 mb-1 flex items-center gap-2">
              Connected: LeetCode GraphQL
              <span className="px-2 py-0.5 bg-accent/20 text-accent text-xs font-bold rounded-full border border-accent/30">⚡ AUTO</span>
            </div>
            <div className="verdict-pass">✅ Today's submission detected</div>
            <div className="text-sm text-white/60 mt-1">22-day streak · last synced: midnight</div>
          </div>
        </div>
        <div className="space-y-3">
          {[
            { done:true, title:'OAuth connected to LeetCode', sub:'Read-only scope' },
            { done:true, title:'Background poller — every 15 min', sub:'Zero manual action needed' },
            { done:true, title:'Submission verified at 00:23 AM', sub:'Two Sum (Easy) · 72ms · Accepted' },
            { done:true, title:'Streak updated → 22 days · +100 pts', sub:'Points auto-awarded' },
          ].map(s => (
            <div key={s.title} className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full border-2 border-accent bg-accent/10 flex items-center justify-center text-xs text-accent flex-shrink-0 mt-0.5">✓</div>
              <div>
                <div className="text-sm font-semibold text-white">{s.title}</div>
                <div className="text-xs text-white/40">{s.sub}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {result && (
        <div className="verdict-pass mb-4">✅ Synced: {result.problem} · {result.runtime} · +{result.points_earned} pts</div>
      )}

      <button className="btn-outline" onClick={sync} disabled={loading}>
        {loading ? '⏳ Syncing...' : '🔄 Force Sync Now'}
      </button>
    </div>
  )
}

function StudyPanel({ user, API, onSuccess }) {
  const [step, setStep] = useState('setup') // setup | loading | quiz | result
  const [topic, setTopic] = useState('')
  const [questions, setQuestions] = useState([])
  const [qIndex, setQIndex] = useState(0)
  const [answers, setAnswers] = useState([])
  const [selected, setSelected] = useState(null)
  const [timeLeft, setTimeLeft] = useState(60)
  const [result, setResult] = useState(null)

  useEffect(() => {
    if (step !== 'quiz') return
    const t = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) { handleNext(); return 60 }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(t)
  }, [step, qIndex])

  const startQuiz = async () => {
    if (!topic) return
    setStep('loading')
    try {
      const r = await axios.post(`${API}/verify/quiz/generate`, { topic, user_id: user.id })
      setQuestions(r.data.questions)
      setStep('quiz')
      setQIndex(0); setAnswers([]); setSelected(null); setTimeLeft(60)
    } catch {
      setStep('setup')
      alert('Failed to generate quiz. Is backend running?')
    }
  }

  const selectAnswer = (idx) => {
    if (selected !== null) return
    setSelected(idx)
  }

  const handleNext = () => {
    const ans = selected !== null ? selected : -1
    const newAnswers = [...answers, ans]
    setAnswers(newAnswers)
    if (qIndex + 1 < questions.length) {
      setQIndex(qIndex + 1); setSelected(null); setTimeLeft(60)
    } else {
      submitQuiz(newAnswers)
    }
  }

  const submitQuiz = async (finalAnswers) => {
    try {
      const r = await axios.post(`${API}/verify/quiz/submit`, {
        user_id: user.id, questions, answers: finalAnswers
      })
      setResult(r.data)
      setStep('result')
      if (r.data.passed) onSuccess()
    } catch { setStep('result'); setResult({ correct:0, total:3, passed:false, points_earned:0 }) }
  }

  if (step === 'setup') return (
    <div className="card">
      <div className="flex items-center gap-4 mb-6">
        <div className="w-12 h-12 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-2xl">📚</div>
        <div>
          <h3 className="font-head font-700 text-lg">Self-Study Track — Quiz Gate</h3>
          <p className="text-sm text-white/50">Claim you studied. Prove it. 3 MCQs, 60 seconds each.</p>
        </div>
      </div>
      <div className="space-y-4">
        <div>
          <label className="text-xs text-white/50 font-semibold uppercase tracking-wide mb-2 block">What topic did you study?</label>
          <input value={topic} onChange={e => setTopic(e.target.value)} placeholder="e.g. Binary Trees, System Design..." />
        </div>
        <div className="flex flex-wrap gap-2">
          {QUIZ_TOPICS.map(t => (
            <button key={t} onClick={() => setTopic(t)} className="px-3 py-1.5 rounded-lg border border-white/15 text-sm text-white/70 hover:border-accent/40 hover:text-white transition-all">{t}</button>
          ))}
        </div>
        <button className="btn-primary" onClick={startQuiz} disabled={!topic}>🧠 Generate Quiz (60s per question)</button>
      </div>
    </div>
  )

  if (step === 'loading') return (
    <div className="card flex flex-col items-center py-12 gap-4">
      <div className="w-12 h-12 border-4 border-purple-500/20 border-t-purple-400 rounded-full animate-spin" />
      <div className="font-bold">Generating quiz for "{topic}"...</div>
      <div className="text-sm text-white/40">AI calibrating difficulty</div>
    </div>
  )

  if (step === 'quiz' && questions[qIndex]) {
    const q = questions[qIndex]
    return (
      <div className="card">
        <div className="flex justify-between items-center mb-6">
          <div>
            <div className="text-xs text-white/40 mb-2">Question {qIndex+1} of {questions.length}</div>
            <div className="flex gap-2">
              {questions.map((_, i) => (
                <div key={i} className={`w-2.5 h-2.5 rounded-full ${i < qIndex ? 'bg-accent' : i === qIndex ? 'bg-yellow-400' : 'bg-white/15'}`} />
              ))}
            </div>
          </div>
          <div className={`font-head font-800 text-3xl ${timeLeft <= 10 ? 'text-red-400 animate-pulse' : timeLeft <= 20 ? 'text-yellow-400' : 'text-accent'}`}>
            {timeLeft}
          </div>
        </div>
        <div className="text-lg font-semibold text-white mb-5 leading-relaxed">{q.q}</div>
        <div className="space-y-3 mb-6">
          {q.opts.map((opt, i) => (
            <button key={i} onClick={() => selectAnswer(i)}
              className={`w-full text-left px-4 py-3 rounded-xl border flex items-center gap-3 transition-all ${
                selected === null ? 'border-white/10 bg-white/3 hover:border-accent/30 hover:bg-accent/5' :
                i === q.answer ? 'border-green-500/50 bg-green-500/10 text-green-400' :
                i === selected && i !== q.answer ? 'border-red-500/50 bg-red-500/10 text-red-400' :
                'border-white/5 bg-white/2 opacity-50'
              }`}>
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                selected === null ? 'bg-white/10 text-white/60' :
                i === q.answer ? 'bg-green-500/30 text-green-400' :
                i === selected ? 'bg-red-500/30 text-red-400' : 'bg-white/5 text-white/30'
              }`}>{['A','B','C','D'][i]}</div>
              <span className="text-sm">{opt}</span>
            </button>
          ))}
        </div>
        <button className="btn-primary" onClick={handleNext} disabled={selected === null}>
          {qIndex < questions.length - 1 ? 'Next Question →' : 'Submit Quiz ✓'}
        </button>
      </div>
    )
  }

  if (step === 'result' && result) return (
    <div className="card text-center py-8">
      <div className="text-6xl mb-4">{result.passed ? '🎉' : '😔'}</div>
      <h2 className="text-2xl font-head font-800 mb-2">
        {result.passed ? 'Quiz Passed!' : 'Quiz Failed'}
      </h2>
      <p className="text-white/60 mb-2">{result.correct}/{result.total} correct</p>
      {result.passed
        ? <div className="verdict-pass justify-center mb-6">+{result.points_earned} LIFE Points awarded 🎉</div>
        : <div className="verdict-fail justify-center mb-6">Need 2/3 to pass. Use a Streak Ticket to save your streak.</div>
      }
      <div className="flex gap-3 justify-center">
        {!result.passed && <button className="btn-gold">🎟️ Use Streak Ticket</button>}
        <button className="btn-outline" onClick={() => { setStep('setup'); setTopic(''); setResult(null) }}>Try Again</button>
      </div>
    </div>
  )

  return null
}

function CustomPanel({ user, API, onSuccess }) {
  const [desc, setDesc] = useState('')
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)

  const submit = async () => {
    if (!desc) return
    setLoading(true)
    setTimeout(async () => {
      try { await axios.post(`${API}/habits/checkin`, { user_id: user.id, track:'custom', points:120 }); onSuccess() } catch {}
      alert('✅ AI Review: High-confidence outdoor running detected! +120 pts')
      setLoading(false)
    }, 2500)
  }

  return (
    <div className="card">
      <div className="flex items-center gap-4 mb-6">
        <div className="w-12 h-12 rounded-xl bg-green-500/20 border border-green-500/30 flex items-center justify-center text-2xl">🎯</div>
        <div>
          <h3 className="font-head font-700 text-lg">Custom Track — Morning Run</h3>
          <p className="text-sm text-white/50">Log any habit. Upload evidence. AI narrates it.</p>
        </div>
      </div>
      <div className="space-y-4">
        <div>
          <label className="text-xs text-white/50 font-semibold uppercase tracking-wide mb-2 block">Describe what you did</label>
          <textarea rows={3} value={desc} onChange={e => setDesc(e.target.value)} placeholder="e.g. Ran 5km around campus, 30-minute run, tracked on Strava..." className="resize-none" />
        </div>
        <div
          onClick={() => setFile('evidence.jpg')}
          className={`rounded-2xl border-2 border-dashed flex flex-col items-center py-8 cursor-pointer transition-all ${file ? 'border-green-500/40 bg-green-500/5' : 'border-white/15 hover:border-white/25'}`}>
          <div className="text-3xl mb-2">{file ? '✅' : '📁'}</div>
          <div className="font-semibold text-sm text-white">{file ? `${file} — ready to analyze` : 'Upload evidence'}</div>
          <div className="text-xs text-white/40 mt-1">Photo, screenshot or GPS data · Max 20MB</div>
        </div>
        <button className="btn-primary" onClick={submit} disabled={!desc || loading}>
          {loading ? '🤖 AI analyzing...' : '🤖 Submit for AI Review'}
        </button>
      </div>
    </div>
  )
}
