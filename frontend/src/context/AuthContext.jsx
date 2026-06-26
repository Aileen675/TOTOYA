import { createContext, useContext, useState, useCallback } from 'react'
import { api } from '../lib/api'

const AuthCtx = createContext(null)
export const useAuth = () => useContext(AuthCtx)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('user')) || null } catch { return null }
  })

  const save = (u) => { setUser(u); u ? localStorage.setItem('user', JSON.stringify(u)) : localStorage.removeItem('user') }

  const login = useCallback(async (username, password) => {
    const { data } = await api.post('/auth/login', { username, password })
    save(data.data)
    return data.data
  }, [])

  const register = useCallback(async (payload) => {
    const { data } = await api.post('/auth/register', payload)
    return data
  }, [])

  const logout = useCallback(async () => {
    try { await api.post('/auth/logout') } catch { /* ignore */ }
    save(null)
  }, [])

  // เรียกตอนเปิดแอป — ตรวจ session จาก cookie (sync ข้อมูลล่าสุด)
  const refresh = useCallback(async () => {
    try { const { data } = await api.get('/auth/me'); save(data.data); return data.data }
    catch { save(null); return null }
  }, [])

  const value = {
    user, setUser: save, login, register, logout, refresh,
    isAuthenticated: !!user,
    isHR: user?.role === 'hr',
    isEvaluatee: user?.role === 'evaluatee',
    isCommittee: user?.role === 'committee'
  }
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>
}
