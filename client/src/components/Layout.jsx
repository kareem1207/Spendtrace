import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/auth'
import { useWorkspaces } from '../context/workspaces'
import WorkspaceProvider from '../context/WorkspaceContext'
import Brand from './Brand'
import Icon from './Icon'
import './Layout.css'

function WorkspaceLayout() {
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
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default function Layout() {
  const location = useLocation()
  // Reload access when switching pages or refreshing after a member change.
  return (
    <WorkspaceProvider key={location.key}>
      <WorkspaceLayout />
    </WorkspaceProvider>
  )
}
