import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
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
  const { user } = useAuth()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const admins = workspace.members.filter(member => member.role === 'admin')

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
    const email = fields.get('email').trim()
    if (!validEmail(email)) {
      setError('Enter a valid email address.')
      return
    }
    update(() => addMember(workspace.id, email, fields.get('role')))
  }

  function remove(person) {
    if (window.confirm(`Remove ${person.name} from ${workspace.name}?`)) {
      update(() => removeMember(workspace.id, person.id), person.id === user.id)
    }
  }

  return (
    <>
      <h1>Workspace settings</h1>
      <p>{workspace.name} · {workspace.currency}</p>
      <RoleGate role="admin">
        <section className="panel">
          <h2>Add a member</h2>
          <p>Use the email address of an existing Spendtrace account.</p>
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
      <h2>Members ({workspace.members.length})</h2>
      <ul className="panel members">
        {workspace.members.map(({ user: person, role }) => {
          const lastAdmin = role === 'admin' && admins.length === 1
          return (
            <li key={person.id}>
              <div className="member-info">
                <strong>{person.name}{user.id === person.id && ' (you)'}</strong>
                <p>{person.email}</p>
              </div>
              {workspace.role !== 'admin' && <span className="role">{role}</span>}
              <RoleGate role="admin">
                <RoleSelect
                  value={role}
                  label={`Role for ${person.name}`}
                  disabled={busy || lastAdmin}
                  onChange={event => {
                    const nextRole = event.target.value
                    update(() => changeRole(workspace.id, person.id, nextRole))
                  }}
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
