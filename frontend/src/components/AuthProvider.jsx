import { useEffect, useState } from 'react'
import { AuthContext } from '../lib/auth'
import { api, getToken, setToken } from '../lib/api'

export default function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(() => Boolean(getToken()))
  const [sessionError, setSessionError] = useState('')

  useEffect(() => {
    const token = getToken()
    if (!token) return
    const controller = new AbortController()
    api('/mi-cuenta', { signal: controller.signal })
      .then((usuario) => {
        if (token === getToken()) setSession(usuario)
      })
      .catch((error) => {
        if (controller.signal.aborted || token !== getToken()) return
        if (error.status === 401) setToken(null)
        else setSessionError(error.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [])

  function startSession({ token, usuario }, remember = false) {
    setToken(token, remember)
    setSession(usuario)
    setSessionError('')
    setLoading(false)
  }

  async function revokeSession() {
    try {
      await api('/auth/logout', { method: 'POST' })
    } catch (error) {
      if (error.status !== 401) throw error
    }
  }

  function clearSession() {
    setToken(null)
    setSession(null)
    setSessionError('')
  }

  return (
    <AuthContext.Provider value={{ session, loading, sessionError, startSession, setSession, revokeSession, clearSession }}>
      {children}
    </AuthContext.Provider>
  )
}
