import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Landing from './pages/Landing'
import Dashboard from './pages/Dashboard'
import Habits from './pages/Habits'
import Community from './pages/Community'
import Rewards from './pages/Rewards'
import Navbar from './components/Navbar'

function PrivateRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return (
    <div className="min-h-screen bg-dark flex items-center justify-center">
      <div className="text-center">
        <div className="text-4xl mb-4 animate-pulse">⚡</div>
        <div className="text-accent font-head font-bold">Loading LIFE...</div>
      </div>
    </div>
  )
  return user ? children : <Navigate to="/" replace />
}

export default function App() {
  const { user } = useAuth()
  return (
    <div className="min-h-screen bg-dark" style={{ fontFamily: "'Inter', sans-serif" }}>
      {/* Mesh gradient background */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute inset-0" style={{
          background: 'radial-gradient(ellipse 80% 60% at 50% -10%, rgba(0,229,204,0.08) 0%, transparent 70%), radial-gradient(ellipse 60% 40% at 80% 80%, rgba(155,89,182,0.06) 0%, transparent 60%)'
        }} />
      </div>
      <div className="relative z-10">
        {user && <Navbar />}
        <Routes>
          <Route path="/" element={user ? <Navigate to="/dashboard" replace /> : <Landing />} />
          <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/habits" element={<PrivateRoute><Habits /></PrivateRoute>} />
          <Route path="/community" element={<PrivateRoute><Community /></PrivateRoute>} />
          <Route path="/rewards" element={<PrivateRoute><Rewards /></PrivateRoute>} />
        </Routes>
      </div>
    </div>
  )
}
