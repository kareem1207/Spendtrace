import { useEffect, useState } from 'react'
import { Link, useMatch } from 'react-router-dom'
import { errorMessage } from '../api/client'
import { getWorkspace, listWorkspaces } from '../api/workspaces'
import { WorkspaceContext } from './workspaces'

export default function WorkspaceProvider({ children }) {
  const match = useMatch('/workspaces/:workspaceId/*')
  const id = match?.params.workspaceId
  const [workspaces, setWorkspaces] = useState([])
  const [workspace, setWorkspace] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    async function load() {
      try {
        const mine = await listWorkspaces()
        const selected = id ? await getWorkspace(id) : null
        if (active) {
          setWorkspaces(mine)
          setWorkspace(selected)
        }
      } catch (err) {
        if (active) {
          setError(errorMessage(err))
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    load()
    return () => {
      active = false
    }
  }, [id])

  if (loading) {
    return <p className="status">Loading workspaces…</p>
  }

  if (error) {
    return (
      <div className="status">
        <p role="alert">{error}</p>
        {id && <Link to="/workspaces">Back to workspaces</Link>}
        {!id && <button onClick={() => window.location.reload()}>Try again</button>}
      </div>
    )
  }

  return (
    <WorkspaceContext.Provider value={{ workspaces, workspace }}>
      {children}
    </WorkspaceContext.Provider>
  )
}
