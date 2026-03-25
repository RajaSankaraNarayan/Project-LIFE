import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const TIERS = {
  1: { name: 'Rookie', emoji: '🌱', cls: 'tier-rookie' },
  2: { name: 'Grind', emoji: '⚡', cls: 'tier-grind' },
  3: { name: 'Elite', emoji: '💎', cls: 'tier-elite' },
  4: { name: 'Legend', emoji: '👑', cls: 'tier-legend' },
}

export default function Navbar() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const tier = TIERS[user?.tier || 1]

  const links = [
    { to: '/dashboard', label: '🏠 Dashboard' },
    { to: '/habits', label: '✅ Habits' },
    { to: '/community', label: '👥 Community' },
    { to: '/rewards', label: '🎁 Rewards' },
  ]

  return (
    <nav className="sticky top-0 z-50 flex items-center justify-between px-6 py-3 border-b border-white/8" style={{ background: 'rgba(7,7,15,0.85)', backdropFilter: 'blur(20px)' }}>
      <Link to="/dashboard" className="flex items-center gap-2 text-accent font-head font-800 text-lg">
        <div className="w-8 h-8 rounded-lg bg-accent/20 border border-accent/30 flex items-center justify-center text-sm">⚡</div>
        LIFE
      </Link>
      <ul className="flex items-center gap-1 list-none m-0 p-0">
        {links.map(l => (
          <li key={l.to}>
            <Link
              to={l.to}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                location.pathname === l.to
                  ? 'bg-accent/15 text-accent border border-accent/25'
                  : 'text-white/60 hover:text-white hover:bg-white/5'
              }`}
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
      <div className="flex items-center gap-3">
        <div className="px-3 py-1.5 rounded-lg bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 text-sm font-bold">
          💰 {user?.points?.toLocaleString() || 0}
        </div>
        <span className={tier.cls}>{tier.emoji} {tier.name}</span>
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-dark"
          style={{ background: 'linear-gradient(135deg,#00e5cc,#9b59b6)' }}
          title={user?.name}
        >
          {user?.name?.slice(0, 2).toUpperCase() || 'RS'}
        </div>
        <button 
          onClick={() => { logout(); navigate('/') }} 
          className="px-3 py-1 text-xs font-semibold rounded bg-red-500/10 text-red-500 border border-red-500/20 hover:bg-red-500/20 transition-all"
        >
          Logout
        </button>
      </div>
    </nav>
  )
}
