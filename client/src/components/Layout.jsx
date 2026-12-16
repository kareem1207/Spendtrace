import { useState } from 'react'
import { NavLink, Outlet, useLocation, useMatch, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/auth'
import { useWorkspaces } from '../context/workspaces'
import WorkspaceProvider from '../context/WorkspaceContext'
import Brand from './Brand'
import Icon from './Icon'
import { sampleMembers } from '../preview/sampleMembers'
import './Layout.css'

function WorkspaceLayout({ preview, setPreview }) {
  const { user, logout } = useAuth()
  const { workspaces, workspace } = useWorkspaces()
  const navigate = useNavigate()
  const location = useLocation()
  const page = location.pathname.endsWith('/settings') ? 'settings' : 'dashboard'

  function switchWorkspace(event) {
    navigate(`/workspaces/${event.target.value}/${page}`)
  }

  return (
    <div className="shell">
      <aside className="sidebar">
        <Brand />
        <nav>
          <NavLink to="/workspaces" end>
            <Icon name="workspaces" /> Workspaces
          </NavLink>
          {workspace && (
            <>
              <NavLink to={`/workspaces/${workspace.id}/dashboard`}>
                <Icon name="grid" /> Dashboard
              </NavLink>
              <NavLink to={`/workspaces/${workspace.id}/settings`}>
                <Icon name="settings" /> Settings
              </NavLink>
            </>
          )}
        </nav>
        <button onClick={logout}><Icon name="logout" /> Log out</button>
      </aside>
      <div className="main-area">
        <header>
          {workspaces.length > 0 && (
            <select aria-label="Switch workspace" value={workspace?.id || ''} onChange={switchWorkspace}>
              <option value="" disabled>Choose a workspace</option>
              {workspaces.map(item => (
                <option value={item.id} key={item.id}>{item.name}</option>
              ))}
            </select>
          )}
          <div className="account">
            <span className="avatar">{user.name[0].toUpperCase()}</span>
            <span>{user.name}</span>
          </div>
        </header>
        <main className="content">
          {import.meta.env.DEV && workspace && (
            <div className={preview ? 'preview-bar active' : 'preview-bar'}>
              {preview && (
                <div role="status">
                  <strong>Sample data</strong>
                  <p>Changes stay in this preview. Refresh or switch workspaces to reset.</p>
                </div>
              )}
              <button onClick={() => setPreview(preview ? null : sampleMembers)}>
                {!preview && <Icon name="eye" />}
                {preview ? 'Exit preview' : 'Preview sample data'}
              </button>
            </div>
          )}
          <Outlet key={preview ? 'preview' : 'live'} context={{ preview, setPreview }} />
        </main>
      </div>
    </div>
  )
}

function WorkspaceSession() {
  const location = useLocation()
  const [preview, setPreview] = useState(null)

  // Reload access when switching pages or refreshing after a member change.
  return (
    <WorkspaceProvider key={location.key}>
      <WorkspaceLayout preview={preview} setPreview={setPreview} />
    </WorkspaceProvider>
  )
}

export default function Layout() {
  const match = useMatch('/workspaces/:workspaceId/*')
  // Keep the preview between Dashboard and Settings, never across workspaces.
  return <WorkspaceSession key={match?.params.workspaceId} />
}
