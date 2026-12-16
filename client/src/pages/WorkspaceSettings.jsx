import { useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import { addMember, changeRole, removeMember } from '../api/workspaces'
import { errorMessage } from '../api/client'
import { useAuth } from '../context/auth'
import { useWorkspaces } from '../context/workspaces'
import { validEmail } from '../validation'
import RoleGate from '../components/RoleGate'
import RoleSelect from '../components/RoleSelect'
import Icon from '../components/Icon'

export default function WorkspaceSettings() {
  const { workspace } = useWorkspaces()
  const { preview, setPreview } = useOutletContext()
  const members = preview?.members ?? workspace.members
  const { user } = useAuth()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const admins = members.filter(member => member.role === 'admin')

  async function update(action, leaving = false) {
    setBusy(true)
    setError('')
    try {
      await action()
      navigate(leaving ? '/workspaces' : '.', { replace: true })
    } catch (err) {
      setError(errorMessage(err))
      setBusy(false)
    }
  }

  function add(event) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const email = fields.get('email').trim().toLowerCase()
    const role = fields.get('role')
    if (!validEmail(email)) {
      setError('Enter a valid email address.')
      return
    }

    if (preview) {
      if (members.some(member => member.user.email === email)) {
        setError('This person is already in the preview.')
        return
      }
      const person = { id: email, email, name: email.split('@')[0] }
      setPreview({ ...preview, members: [...members, { user: person, role }] })
      setError('')
      event.currentTarget.reset()
      return
    }
    update(() => addMember(workspace.id, email, role))
  }

  function editRole(person, role) {
    if (preview) {
      const updated = members.map(member => {
        if (member.user.id === person.id) {
          return { ...member, role }
        }
        return member
      })
      setPreview({ ...preview, members: updated })
      setError('')
      return
    }
    update(() => changeRole(workspace.id, person.id, role))
  }

  function remove(person) {
    if (preview) {
      setPreview({ ...preview, members: members.filter(member => member.user.id !== person.id) })
      setError('')
      return
    }
    if (window.confirm(`Remove ${person.name} from ${workspace.name}?`)) {
      update(() => removeMember(workspace.id, person.id), person.id === user.id)
    }
  }

  return (
    <>
      <h1>Workspace settings</h1>
      <p>{workspace.name} · {workspace.currency} billing</p>
      <RoleGate role="admin">
        <section className="panel">
          <h2>{preview ? 'Add a sample member' : 'Add a member'}</h2>
          <p>{preview
            ? 'Try any example email address. No account is needed.'
            : 'Use the email address of an existing Spendtrace account.'}</p>
          <form className="inline-form" onSubmit={add} noValidate>
            <label>
              Email address
              <input type="email" name="email" placeholder="teammate@company.com" required />
            </label>
            <label>
              Role
              <RoleSelect disabled={busy} />
            </label>
            <button disabled={busy}><Icon name="plus" /> Add member</button>
          </form>
        </section>
      </RoleGate>

      {error && <p className="error" role="alert">{error}</p>}
      <h2>{preview ? 'Sample members' : 'Members'} ({members.length})</h2>
      <ul className="panel members">
        {members.map(({ user: person, role }) => {
          const lastAdmin = role === 'admin' && admins.length === 1
          const isMe = user.id === person.id
          const name = isMe ? user.name : person.name
          return (
            <li key={person.id}>
              <div className="member-info">
                <strong>{name}{isMe && ' (you)'}</strong>
                <p>{person.email}</p>
              </div>
              {workspace.role !== 'admin' && <span className="role">{role}</span>}
              <RoleGate role="admin">
                <RoleSelect
                  value={role}
                  label={`Role for ${name}`}
                  disabled={busy || lastAdmin}
                  onChange={event => editRole(person, event.target.value)}
                />
                <button className="remove" disabled={busy || lastAdmin}
                  onClick={() => remove(person)}>Remove</button>
              </RoleGate>
            </li>
          )
        })}
      </ul>
      <RoleGate role="admin">
        {admins.length === 1 && <p>Add another admin to change or remove the last admin.</p>}
      </RoleGate>
    </>
  )
}
