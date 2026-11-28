import { useState } from 'react'
import { mockApi } from '../services/mockApi'

export function useAuth() {
  const [session, setSession] = useState(() => JSON.parse(localStorage.getItem('gv_session') || 'null'))
  const login = async (email, password) => {
    const next = await mockApi.authenticate({ email, password })
    localStorage.setItem('gv_session', JSON.stringify(next))
    setSession(next)
    return next
  }
  const logout = () => {
    localStorage.removeItem('gv_session')
    setSession(null)
  }
  return { session, login, logout }
}
