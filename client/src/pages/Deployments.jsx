import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import useWorkspaceApi from '../hooks/useWorkspaceApi'
import useWorkspaceData from '../hooks/useWorkspaceData'
import LoadState from '../components/LoadState'
import Deployment from '../components/Deployment'
import { utcTime } from '../format'

export default function Deployments() {
  const { preview } = useOutletContext()
  const { getDeployments, linkRepo, syncRepo, unlinkRepo } = useWorkspaceApi()
  const { workspace, data, busy, error, update, retry } = useWorkspaceData(getDeployments)
  const [notice, setNotice] = useState('')

  if (!data) {
    return <LoadState error={error} retry={retry} />
  }

  async function sync(event) {
    event.preventDefault()
    const form = event.currentTarget
    const fields = new FormData(form)
    const token = fields.get('token')?.trim()
    if (!preview) {
      form.elements.token.value = ''
    }
    setNotice('')
    const saved = await update(() => {
      if (data.repo) {
        return syncRepo(workspace.id, token)
      }
      return linkRepo(workspace.id, fields.get('repo'), token)
    })
    if (saved) {
      setNotice('Deployment history updated.')
    }
  }

  async function unlink() {
    if (window.confirm('Unlink GitHub and clear this workspace’s saved deployment history?')) {
      setNotice('')
      const removed = await update(() => unlinkRepo(workspace.id))
      if (removed) {
        setNotice('Repository unlinked.')
      }
    }
  }

  return (
    <>
      <h1>Deployments</h1>
      <p>Match successful GitHub deployments with service spikes on the dashboard.</p>
      <section className="panel">
        {data.repo ? (
          <>
            <h2>{preview ? data.repo : <a href={'https://github.com/' + data.repo} target="_blank" rel="noreferrer">{data.repo}</a>}</h2>
            <p>Last sync {utcTime(data.syncedAt)}</p>
          </>
        ) : <h2>No linked repository</h2>}
        {workspace.role === 'admin' && (
          <form onSubmit={sync}>
            <div className="form-grid">
              {!data.repo && (
                <label>
                  GitHub repository
                  <input name="repo" placeholder="owner/repository" required />
                </label>
              )}
              {!preview && <label>
                GitHub token (optional)
                <input name="token" type="password" autoComplete="off" placeholder="For private repositories" />
              </label>}
            </div>
            {preview
              ? <p>Linking and syncing simulate GitHub activity. Each sync adds a sample deployment.</p>
              : <p>Use a token with deployment read access if needed. It’s used once and discarded.
                All workspace members can see synced history.</p>}
            <div className="actions">
              <button disabled={busy}>{busy ? 'Updating…' : data.repo ? 'Sync deployments' : 'Link repository'}</button>
              {data.repo && <button type="button" className="remove" disabled={busy} onClick={unlink}>Unlink</button>}
            </div>
          </form>
        )}
        {error && <p className="error" role="alert">{error}</p>}
        {notice && <p className="notice" role="status">{notice}</p>}
      </section>
      <h2>Deployment history</h2>
      <p>{preview ? 'Simulated deployment history for this preview.' : 'Each manual sync checks the 20 most recent deployments. Up to 200 are kept.'}</p>
      {data.deployments.length > 0 ? (
        <section className="panel">
          {data.deployments.map(item => <Deployment key={item.githubId} repo={data.repo} item={item} />)}
        </section>
      ) : (
        <p>{data.repo ? 'No deployment records found on GitHub.' : 'An admin can link a repository to get started.'}</p>
      )}
    </>
  )
}
