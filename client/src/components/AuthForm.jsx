import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { login, register } from '../api/auth'
import { errorMessage } from '../api/client'
import { useAuth } from '../context/auth'
import { checkCredentials } from '../validation'
import Brand from './Brand'
import Icon from './Icon'

export default function AuthForm({ signingUp = false }) {
  const { user, startSession } = useAuth()
  const [visible, setVisible] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const action = signingUp ? 'Create account' : 'Log in'

  if (user) {
    return <Navigate to="/workspaces" replace />
  }

  async function submit(event) {
    event.preventDefault()
    const fields = Object.fromEntries(new FormData(event.currentTarget))
    const problem = checkCredentials(fields)
    if (problem) {
      setError(problem)
      return
    }

    setBusy(true)
    setError('')
    try {
      const authenticate = signingUp ? register : login
      const session = await authenticate(fields)
      startSession(session)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <Brand />
        <div className="auth-content">
          <h1>{signingUp ? 'Create your account' : 'Welcome back'}</h1>
          <p>{signingUp ? 'Get started with Spendtrace.' : 'Log in to your Spendtrace account.'}</p>
          <form onSubmit={submit} noValidate>
            {signingUp && (
              <label>
                Full name
                <span className="field">
                  <Icon name="user" />
                  <input name="name" placeholder="Your name" autoComplete="name" required />
                </span>
              </label>
            )}
            <label>
              Email address
              <span className="field">
                <Icon name="mail" />
                <input name="email" type="email" placeholder="you@company.com" autoComplete="email" required />
              </span>
            </label>
            <div>
              <label htmlFor="password">Password</label>
              <div className="field">
                <Icon name="lock" />
                <input id="password" name="password" type={visible ? 'text' : 'password'}
                  placeholder={signingUp ? 'Create a password' : 'Enter your password'}
                  aria-describedby={signingUp ? 'password-hint' : undefined}
                  autoComplete={signingUp ? 'new-password' : 'current-password'} required />
                <button type="button" className="eye" onClick={() => setVisible(!visible)}
                  aria-controls="password"
                  aria-label={visible ? 'Hide password' : 'Show password'}>
                  <Icon name={visible ? 'hidden' : 'eye'} />
                </button>
              </div>
              {signingUp && <p id="password-hint" className="password-hint">Use at least 8 characters.</p>}
            </div>
            {error && <p className="error" role="alert">{error}</p>}
            <button disabled={busy}>
              {busy ? 'Please wait…' : action}
              <Icon name="arrow" />
            </button>
          </form>
          <p className="auth-link">
            {signingUp ? 'Already have an account? ' : 'New to Spendtrace? '}
            <Link to={signingUp ? '/login' : '/register'}>
              {signingUp ? 'Log in' : 'Create an account'}
            </Link>
          </p>
        </div>
      </section>
      <aside className="art-panel">
        <h2>Where did your cloud spend go?</h2>
        <p>Explore daily costs, set team budgets and trace spikes back to nearby deployments.</p>
      </aside>
    </main>
  )
}
