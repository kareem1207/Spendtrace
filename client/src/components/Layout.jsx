import { useState } from 'react'
import { NavLink, Outlet, useLocation, useMatch, useNavigate } from 'react-router-dom'
import { Building2, ChevronsUpDown, Eye, FlaskConical, X } from 'lucide-react'
import { useAuth } from '../context/auth'
import { useWorkspaces } from '../context/workspaces'
import { workspacePages } from '../workspacePages'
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

function WorkspaceLayout({ preview, setPreview }) {
  const { user, logout } = useAuth()
  const { saving } = useCurrency()
  const { workspaces, workspace } = useWorkspaces()
  const navigate = useNavigate()
  const location = useLocation()
  const directory = useMatch('/workspaces')
  const [starting, setStarting] = useState(false)
  const [error, setError] = useState('')

  function switchWorkspace(event) {
    const page = directory ? 'dashboard' : location.pathname.split('/').filter(Boolean).at(-1)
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
        if (directory) {
          navigate(`/workspaces/${workspace.id}/dashboard`)
        }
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
          <NavLink to="/workspaces" end state={{ workspaceId: workspace?.id }}>
            <Icon name="workspaces" /> Workspaces
          </NavLink>
          {workspace && <span className="nav-caption">Workspace</span>}
          {workspace && workspacePages.map(item => (
            <NavLink key={item.path} to={`/workspaces/${workspace.id}/${item.path}`}>
              <Icon name={item.icon} /> {item.label}
            </NavLink>
          ))}
        </nav>
        {preview && (
          <div className="sample-card">
            <strong><FlaskConical size={17} /> Sample workspace</strong>
            <p>Changes stay in this tab. Refresh or leave this workspace to reset.</p>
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
          <CurrencyPicker startingPreview={starting} />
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
          <CurrencyNotice />
          {error && <p role="alert" className="error">{error}</p>}
          <Outlet key={preview ? 'preview' : 'live'} context={{ preview, setPreview }} />
        </main>
      </div>
    </div>
  )
}

export default function Layout() {
  const location = useLocation()
  const match = useMatch('/workspaces/:workspaceId/*')
  const id = match?.params.workspaceId
  const [previousId, setPreviousId] = useState(id)
  const [sample, setPreview] = useState(null)

  // A preview can start on the directory, but belongs only to its target workspace.
  const preview = sample?.workspaceId === id ? sample : null
  if (previousId !== id) {
    setPreviousId(id)
    if (sample && !preview) {
      setPreview(null)
    }
  }

  return (
    <CurrencyProvider preview={preview} setPreview={setPreview}>
      <WorkspaceProvider key={location.key}>
        <WorkspaceLayout preview={preview} setPreview={setPreview} />
      </WorkspaceProvider>
    </CurrencyProvider>
  )
}
