import { useEffect, useState } from 'react'
import { me, updateCurrency } from '../api/auth'
import { AuthContext } from './auth'

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [restoring, setRestoring] = useState(true)
  const [offline, setOffline] = useState(false)

  function logout() {
    localStorage.removeItem('token')
    setUser(null)
  }

  function startSession(session) {
    localStorage.setItem('token', session.token)
    setUser(session.user)
  }

  async function saveCurrency(displayCurrency) {
    await updateCurrency(displayCurrency)
    setUser(current => {
      if (current?.id !== user.id) {
        return current
      }
      return { ...current, displayCurrency }
    })
  }

  useEffect(() => {
    let active = true

    async function restore() {
      try {
        if (localStorage.getItem('token')) {
          const currentUser = await me()
          if (active) {
            setUser(currentUser)
          }
        }
      } catch (error) {
        if (active && error.response?.status !== 401) {
          setOffline(true)
        }
      } finally {
        if (active) {
          setRestoring(false)
        }
      }
    }

    window.addEventListener('session-expired', logout)
    restore()
    return () => {
      active = false
      window.removeEventListener('session-expired', logout)
    }
  }, [])

  if (restoring) {
    return <p className="status">Restoring your session…</p>
  }
  if (offline) {
    return (
      <div className="status">
        <p>Could not restore your session.</p>
        <button onClick={() => window.location.reload()}>Try again</button>
      </div>
    )
  }

  return (
    <AuthContext.Provider value={{ user, startSession, logout, saveCurrency }}>
      {children}
    </AuthContext.Provider>
  )
}
