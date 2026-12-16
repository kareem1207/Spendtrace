import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { createWorkspace } from '../api/workspaces'
import { errorMessage } from '../api/client'
import { useWorkspaces } from '../context/workspaces'
import Icon from '../components/Icon'

export default function Workspaces() {
  const { workspaces } = useWorkspaces()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  async function create(event) {
    event.preventDefault()
    const name = event.currentTarget.elements.namedItem('name').value.trim()
    if (!name) {
      setError('Enter a workspace name.')
      return
    }

    setBusy(true)
    setError('')
    try {
      const workspace = await createWorkspace(name)
      navigate(`/workspaces/${workspace.id}/settings`)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <h1>Workspaces</h1>
      <p>Choose a workspace or create one for your team.</p>
      <section className="panel">
        <form className="inline-form" onSubmit={create}>
          <label>
            Workspace name
            <input name="name" placeholder="e.g. Platform team" required />
          </label>
          <button disabled={busy}>
            <Icon name="plus" /> {busy ? 'Creating…' : 'Create workspace'}
          </button>
        </form>
        {error && <p className="error" role="alert">{error}</p>}
      </section>
      <h2>Your workspaces</h2>
      {workspaces.length === 0 && <p>No workspaces yet. Create your first one above.</p>}
      {workspaces.map(item => (
        <div className="panel workspace-row" key={item.id}>
          <Link to={`/workspaces/${item.id}/dashboard`}>{item.name}</Link>
          <span className="role">{item.role}</span>
          <Link to={`/workspaces/${item.id}/settings`}>Settings <Icon name="arrow" /></Link>
        </div>
      ))}
    </>
  )
}
