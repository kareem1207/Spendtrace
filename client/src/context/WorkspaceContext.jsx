import { useEffect, useState } from 'react'
import { Link, useLocation, useMatch } from 'react-router-dom'
import { errorMessage } from '../api/client'
import { getWorkspace, listWorkspaces } from '../api/workspaces'
import { WorkspaceContext } from './workspaces'

export default function WorkspaceProvider({ children }) {
  const match = useMatch('/workspaces/:workspaceId/*')
  const id = match?.params.workspaceId
  const previousId = useLocation().state?.workspaceId
  const [workspaces, setWorkspaces] = useState([])
  const [workspace, setWorkspace] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    async function load() {
      try {
        const mine = await listWorkspaces()
        // The directory only needs a summary. Recheck membership before restoring a selection.
        const previous = mine.find(item => item.id === previousId)
        const selected = id ? await getWorkspace(id) : previous ?? mine[0] ?? null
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
  }, [id, previousId])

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
