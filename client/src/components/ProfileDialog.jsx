import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { errorMessage } from '../api/client'

export default function ProfileDialog({ name, email, preview, onSave, onClose }) {
  const dialog = useRef(null)
  const [value, setValue] = useState(name)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    dialog.current.showModal()
    dialog.current.querySelector('input').focus()
  }, [])

  async function submit(event) {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      await onSave(value.trim())
      dialog.current.close()
    } catch (err) {
      setError(errorMessage(err))
      setBusy(false)
    }
  }

  return (
    <dialog className="profile-dialog" ref={dialog} aria-labelledby="profile-title"
      onClose={onClose} onCancel={event => { if (busy) event.preventDefault() }}>
      <form onSubmit={submit}>
        <div className="split">
          <h2 id="profile-title">Edit profile</h2>
          <button type="button" className="text-button" aria-label="Close" disabled={busy}
            onClick={() => dialog.current.close()}><X size={19} /></button>
        </div>
        <p>{preview ? 'Changes only apply to this preview.' : 'Teammates across your workspaces can see this name.'}</p>
        <label>
          Display name
          <input value={value} autoComplete="name" required disabled={busy}
            onChange={event => setValue(event.target.value)} />
        </label>
        <label>
          Email address
          <input value={email} type="email" readOnly />
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <div className="actions">
          <button type="button" className="secondary" disabled={busy}
            onClick={() => dialog.current.close()}>Cancel</button>
          <button disabled={busy || !value.trim() || name === value.trim()}>
            {busy ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </form>
    </dialog>
  )
}
