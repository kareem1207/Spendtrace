import { useState } from 'react'
import { NavLink, Outlet, useLocation, useMatch, useNavigate } from 'react-router-dom'
import { Building2, ChevronsUpDown, Eye, FlaskConical, X } from 'lucide-react'
import { useAuth } from '../context/auth'
import { useWorkspaces } from '../context/workspaces'
import WorkspaceProvider from '../context/WorkspaceContext'
import CurrencyProvider from '../context/CurrencyContext'
import { useCurrency } from '../context/currency'
import CurrencyPicker, { CurrencyNotice } from './CurrencyPicker'
import Brand from './Brand'
import ProfileMenu from './ProfileMenu'
import Icon from './Icon'
import './Layout.css'
import './Reports.css'
import './Dropdowns.css'

const pages = [
  { path: 'dashboard', icon: 'grid', label: 'Dashboard' },
  { path: 'imports', icon: 'upload', label: 'Billing imports' },
  { path: 'budgets', icon: 'budget', label: 'Budgets' },
  { path: 'deployments', icon: 'branch', label: 'Deployments' },
  { path: 'settings', icon: 'settings', label: 'Settings' },
]

function WorkspaceLayout({ preview, setPreview }) {
  const { user, logout } = useAuth()
  const { saving } = useCurrency()
  const { workspaces, workspace } = useWorkspaces()
  const navigate = useNavigate()
  const location = useLocation()
  const [starting, setStarting] = useState(false)
  const [error, setError] = useState('')

  function switchWorkspace(event) {
    const page = workspace ? location.pathname.split('/').filter(Boolean).at(-1) : 'dashboard'
    navigate(`/workspaces/${event.target.value}/${page}`)
  }

  async function togglePreview() {
    if (preview) {
      setPreview(null)
      return
    }
    if (import.meta.env.DEV) {
      setStarting(true)
      setError('')
      try {
        const { default: createPreview } = await import('../preview/createPreview')
        setPreview(createPreview(workspace, user))
      } catch {
        setError('Could not load the sample workspace. Please try again.')
      } finally {
        setStarting(false)
      }
    }
  }

  return (
    <div className="shell">
      <aside className="sidebar">
        <Brand />
        <nav aria-label="Main navigation">
          <span className="nav-caption">Overview</span>
          <NavLink to="/workspaces" end><Icon name="workspaces" /> Workspaces</NavLink>
          {workspace && <span className="nav-caption">Workspace</span>}
          {workspace && pages.map(item => (
            <NavLink key={item.path} to={`/workspaces/${workspace.id}/${item.path}`}>
              <Icon name={item.icon} /> {item.label}
            </NavLink>
          ))}
        </nav>
        {preview && (
          <div className="sample-card">
            <strong><FlaskConical size={17} /> Sample workspace</strong>
            <p>Changes stay in this tab. Refresh or switch workspaces to reset.</p>
          </div>
        )}
        <button className="logout" onClick={logout}><Icon name="logout" /> Log out</button>
      </aside>
      <div className="main-area">
        <header>
          {workspaces.length > 0 && (
            <div className="switcher">
              <Building2 size={18} />
              <select aria-label="Switch workspace" value={workspace?.id || ''} onChange={switchWorkspace}>
                <option value="" disabled hidden>Choose a workspace</option>
                {workspaces.map(item => (
                  <option value={item.id} key={item.id} data-role={item.role}
                    data-initial={Array.from(item.name)[0].toUpperCase()}>
                    {item.name}
                  </option>
                ))}
              </select>
              <ChevronsUpDown size={16} />
            </div>
          )}
          {workspace && <CurrencyPicker startingPreview={starting} />}
          {import.meta.env.DEV && workspace && (
            <div className="preview-tools">
              {preview && <span role="status"><FlaskConical size={16} /> Sample data</span>}
              <button className="secondary" disabled={starting || saving} onClick={togglePreview}>
                {preview ? <X size={16} /> : <Eye size={16} />}
                {preview ? 'Exit preview' : 'Preview sample data'}
              </button>
            </div>
          )}
          <ProfileMenu preview={preview} setPreview={setPreview} startingPreview={starting} />
        </header>
        <main className="content">
          {workspace && <CurrencyNotice />}
          {error && <p role="alert" className="error">{error}</p>}
          <Outlet key={preview ? 'preview' : 'live'} context={{ preview, setPreview }} />
        </main>
      </div>
    </div>
  )
}

function WorkspaceSession() {
  const location = useLocation()
  const [preview, setPreview] = useState(null)
  return (
    <CurrencyProvider preview={preview} setPreview={setPreview}>
      <WorkspaceProvider key={location.key}>
        <WorkspaceLayout preview={preview} setPreview={setPreview} />
      </WorkspaceProvider>
    </CurrencyProvider>
  )
}

export default function Layout() {
  const match = useMatch('/workspaces/:workspaceId/*')
  // Each workspace gets a fresh preview. Navigation within it keeps local edits.
  return <WorkspaceSession key={match?.params.workspaceId} />
}
