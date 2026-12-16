import { useEffect, useState } from 'react'
import { useWorkspaces } from '../context/workspaces'
import { errorMessage } from '../api/client'

export default function useWorkspaceData(load, filters) {
  const { workspace } = useWorkspaces()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(true)
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    let active = true
    async function refresh() {
      setBusy(true)
      setError('')
      try {
        const result = await load(workspace.id, filters)
        if (active) {
          setData(result)
        }
      } catch (err) {
        if (active) {
          setData(null)
          setError(errorMessage(err))
        }
      } finally {
        if (active) {
          setBusy(false)
        }
      }
    }
    refresh()
    return () => {
      active = false
    }
  }, [workspace.id, load, filters, revision])

  function retry() {
    setRevision(value => value + 1)
  }

  async function update(action) {
    setBusy(true)
    setError('')
    try {
      await action()
      retry()
      return true
    } catch (err) {
      setError(errorMessage(err))
      setBusy(false)
      return false
    }
  }

  return { workspace, data, busy, error, update, retry }
}
