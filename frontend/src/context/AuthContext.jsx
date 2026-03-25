import { createContext, useContext, useState, useEffect } from 'react'
import axios from 'axios'

const AuthContext = createContext(null)

const API = 'http://localhost:8000'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(() => localStorage.getItem('life_token'))
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (token) {
      axios.get(`${API}/auth/me/${token}`)
        .then(r => setUser(r.data))
        .catch(() => { setToken(null); localStorage.removeItem('life_token') })
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [token])

  const login = async (email, password) => {
    const r = await axios.post(`${API}/auth/login`, { email, password })
    localStorage.setItem('life_token', r.data.token)
    setToken(r.data.token)
    setUser(r.data.user)
    return r.data.user
  }

  const register = async (name, email, password) => {
    const r = await axios.post(`${API}/auth/register`, { name, email, password })
    localStorage.setItem('life_token', r.data.token)
    setToken(r.data.token)
    setUser(r.data.user)
    return r.data.user
  }

  const logout = () => {
    localStorage.removeItem('life_token')
    setToken(null)
    setUser(null)
  }

  const refreshUser = async () => {
    if (!token) return
    const r = await axios.get(`${API}/auth/me/${token}`)
    setUser(r.data)
  }

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, refreshUser, API }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
