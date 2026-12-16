import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { createWorkspace } from '../api/workspaces'
import { errorMessage } from '../api/client'
import { useWorkspaces } from '../context/workspaces'
import { workspacePages } from '../workspacePages'
import Icon from '../components/Icon'
import './Workspaces.css'

function WorkspaceCard({ item, current }) {
  const path = '/workspaces/' + item.id
  return (
    <article className={current ? 'panel workspace-card current' : 'panel workspace-card'}>
      <div className="workspace-info">
        <span className="workspace-icon"><Icon name="workspaces" /></span>
        <div>
          <h2><Link to={path + '/dashboard'}>{item.name}</Link></h2>
          <span className="workspace-role">{item.role}</span>
          {current && <span className="current-label">Current workspace</span>}
        </div>
        <Link className="open-dashboard" to={path + '/dashboard'}>
          Open dashboard <Icon name="arrow" />
        </Link>
      </div>
      <div className="workspace-shortcuts">
        {workspacePages.filter(page => page.path !== 'dashboard').map(page => (
          <Link key={page.path} to={path + '/' + page.path}>
            <Icon name={page.icon} /> {page.label}
          </Link>
        ))}
      </div>
    </article>
  )
}

export default function Workspaces() {
  const { workspace, workspaces } = useWorkspaces()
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
      {workspace ? (
        <p>Open a dashboard or go straight to a workspace tool.</p>
      ) : (
        <p>Create your first workspace to explore cloud spending, billing imports and budgets.</p>
      )}
      {workspaces.map(item => (
        <WorkspaceCard key={item.id} item={item} current={item.id === workspace.id} />
      ))}
      {workspace && <h2>Create a workspace</h2>}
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
    </>
  )
}
