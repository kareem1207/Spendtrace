import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, ChevronRight, Layers, LogOut, Settings2, UserRoundPen } from 'lucide-react'
import { useAuth } from '../context/auth'
import { useWorkspaces } from '../context/workspaces'
import ProfileDialog from './ProfileDialog'
import './ProfileMenu.css'

function Avatar({ name }) {
  const words = name.split(/\s+/)
  let initials = Array.from(words[0])[0]
  if (words.length > 1) {
    initials += Array.from(words.at(-1))[0]
  }
  return <span className="avatar" aria-hidden="true">{initials.toUpperCase()}</span>
}

export default function ProfileMenu({ preview, setPreview, startingPreview }) {
  const { user, logout, saveName } = useAuth()
  const { workspace } = useWorkspaces()
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(false)
  const container = useRef(null)
  const trigger = useRef(null)
  const name = preview?.name ?? user.name

  useEffect(() => {
    if (!open) {
      return
    }

    function dismiss(event) {
      if (!container.current.contains(event.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
    }
  }, [open])

  function handleKey(event) {
    if (event.key === 'Escape' && open) {
      setOpen(false)
      trigger.current.focus()
    }
  }

  function startEdit() {
    setOpen(false)
    trigger.current.focus()
    setEditing(true)
  }

  async function rename(name) {
    if (preview) {
      setPreview(current => ({ ...current, name }))
      return
    }
    await saveName(name)
  }

  return (
    <div className="profile" ref={container} onKeyDown={handleKey}>
      <button className="profile-trigger" ref={trigger} aria-label="Profile menu"
        aria-expanded={open} aria-controls={open ? 'profile-panel' : undefined}
        onClick={() => setOpen(!open)}>
        <Avatar name={name} />
        <span className="profile-summary">
          <strong>{name}</strong>
          <small>{workspace?.role || 'My account'}</small>
        </span>
        <ChevronDown size={16} />
      </button>

      {open && (
        <div className="profile-panel" id="profile-panel">
          <div className="profile-card">
            <Avatar name={name} />
            {workspace && <span className="role">{workspace.role}</span>}
            <strong>{name}</strong>
            <span>{user.email}</span>
          </div>
          <button onClick={startEdit} disabled={startingPreview}>
            <UserRoundPen /> Edit profile <ChevronRight />
          </button>
          <Link to="/workspaces" state={{ workspaceId: workspace?.id }}>
            <Layers /> All workspaces <ChevronRight />
          </Link>
          {workspace && (
            <Link to={`/workspaces/${workspace.id}/settings`}>
              <Settings2 /> Workspace settings <ChevronRight />
            </Link>
          )}
          <hr />
          <button className="sign-out" onClick={logout}><LogOut /> Log out</button>
        </div>
      )}

      {editing && (
        <ProfileDialog name={name} email={user.email} preview={preview}
          onSave={rename} onClose={() => setEditing(false)} />
      )}
    </div>
  )
}
