import { useState } from 'react'
import { Link } from 'react-router-dom'
import useWorkspaceApi from '../hooks/useWorkspaceApi'
import useWorkspaceData from '../hooks/useWorkspaceData'
import LoadState from '../components/LoadState'
import Icon from '../components/Icon'
import { money, utcTime } from '../format'
import { useCurrency } from '../context/currency'
import { usd } from '../currency'

export default function Imports() {
  const { deleteImport, listImports, uploadCsv } = useWorkspaceApi()
  const { currency } = useCurrency()
  const { workspace, data, busy, error, update, retry } = useWorkspaceData(listImports)
  const [notice, setNotice] = useState('')
  const canEdit = workspace.role !== 'engineer'
  const dashboard = `/workspaces/${workspace.id}/dashboard`

  async function upload(event) {
    event.preventDefault()
    const form = event.currentTarget
    const file = form.elements.file.files[0]
    setNotice('')
    const saved = await update(() => uploadCsv(workspace.id, file))
    if (saved) {
      form.reset()
      setNotice('Imported ' + file.name + '.')
    }
  }

  async function remove(item) {
    if (window.confirm(`Remove ${item.filename} and all its charges? This will update your budget totals.`)) {
      setNotice('')
      const removed = await update(() => deleteImport(workspace.id, item.id))
      if (removed) {
        setNotice('Import removed.')
      }
    }
  }

  if (!data) {
    return <LoadState error={error} retry={retry} />
  }

  return (
    <>
      <h1>Billing imports</h1>
      <p>Charges are grouped by their start date in UTC. Each file adds to the workspace total.</p>
      {canEdit && (
        <section className="panel">
          <h2>Upload a FOCUS CSV</h2>
          <p>Choose a UTF-8 file under 5 MB with up to 25,000 rows in {workspace.currency}.</p>
          <p>Include ChargePeriodStart, ServiceName, BilledCost and BillingCurrency.</p>
          <form className="inline-form" onSubmit={upload}>
            <label>
              Billing file
              <input type="file" name="file" accept=".csv" disabled={busy} required />
            </label>
            <button disabled={busy}><Icon name="upload" />Upload CSV</button>
          </form>
          <a className="example-link" href="/focus-example.csv" download>Download an example CSV</a>
        </section>
      )}
      {error && <p className="error" role="alert">{error}</p>}
      {notice && <p className="notice" role="status">{notice} <Link to={dashboard}>View dashboard</Link></p>}
      <h2>Import history</h2>
      {!data.length && <p>No files imported yet.</p>}
      {data.map(item => (
        <section className="panel record" key={item.id}>
          <div>
            <h2>{item.filename}</h2>
            <p>{item.start} – {item.end} · {item.rowCount.toLocaleString()} rows</p>
            <p>{item.uploadedBy} · {utcTime(item.createdAt)}</p>
          </div>
          <div>
            <strong>{money(item.total, currency)}</strong>
            {currency.code !== item.currency && <p>{money(item.total, usd)} billed</p>}
          </div>
          {canEdit && (
            <button className="remove" disabled={busy} onClick={() => remove(item)}>Remove</button>
          )}
        </section>
      ))}
    </>
  )
}
