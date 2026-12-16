import { useState } from 'react'
import useWorkspaceApi from '../hooks/useWorkspaceApi'
import useWorkspaceData from '../hooks/useWorkspaceData'
import LoadState from '../components/LoadState'
import { money, monthLabel } from '../format'

export default function Budgets() {
  const { deleteBudget, getReport, saveBudget } = useWorkspaceApi()
  const { workspace, data, busy, error, update, retry } = useWorkspaceData(getReport)
  const [editing, setEditing] = useState(null)
  const [notice, setNotice] = useState('')
  const [today] = useState(() => new Date().toISOString())
  const canEdit = workspace.role !== 'engineer'
  const currency = workspace.currency

  if (!data) {
    return <LoadState error={error} retry={retry} />
  }
  const lastDay = data.days.at(-1)?.name || today
  const defaultMonth = lastDay.slice(0, 7)

  async function save(event) {
    event.preventDefault()
    const form = event.currentTarget
    const fields = Object.fromEntries(new FormData(form))
    fields.amount = Number(fields.amount)
    fields.threshold = Number(fields.threshold)
    setNotice('')
    const saved = await update(() => saveBudget(workspace.id, editing?.id, fields))
    if (saved) {
      setEditing(null)
      form.reset()
      setNotice('Budget saved.')
    }
  }

  function edit(budget) {
    setNotice('')
    setEditing(budget)
    window.scrollTo(0, 0)
  }

  async function remove(budget) {
    if (window.confirm('Delete this budget and its alert?')) {
      setNotice('')
      const deleted = await update(() => deleteBudget(workspace.id, budget.id))
      if (deleted) {
        setEditing(null)
        setNotice('Budget deleted.')
      }
    }
  }

  return (
    <>
      <h1>Budgets</h1>
      <p>Track each UTC calendar month. Warnings appear here and on the dashboard.</p>
      {canEdit && (
        <section className="panel">
          <h2>{editing ? 'Edit budget' : 'Create a budget'}</h2>
          <form key={editing?.id || 'new'} onSubmit={save}>
            <div className="form-grid">
              <label>
                Month
                <input name="month" type="month" defaultValue={editing?.month || defaultMonth} required />
              </label>
              <label>
                Service
                <input name="service" list="services" placeholder="Entire workspace"
                  defaultValue={editing?.service} maxLength={250} />
                <datalist id="services">
                  {data.options.service.map(name => <option key={name} value={name} />)}
                </datalist>
              </label>
              <label>
                Limit ({currency})
                <input name="amount" type="number" placeholder="1,000" required min="0.01"
                  max="1000000000000" step="0.01" defaultValue={editing?.amount} />
              </label>
              <label>
                Warn at (%)
                <input name="threshold" type="number" required min="1" max="100"
                  defaultValue={editing?.threshold || 80} />
              </label>
            </div>
            <p>Leave service blank for all spending or use an exact service name.</p>
            <div className="actions">
              <button disabled={busy}>{editing ? 'Save changes' : 'Create budget'}</button>
              {editing && (
                <button type="button" className="secondary" disabled={busy}
                  onClick={() => setEditing(null)}>Cancel</button>
              )}
            </div>
          </form>
        </section>
      )}
      {error && <p className="error" role="alert">{error}</p>}
      {notice && <p className="notice" role="status">{notice}</p>}
      <h2>Monthly limits</h2>
      {!data.budgets.length && <p>No budgets yet.</p>}
      {data.budgets.map(budget => (
        <section key={budget.id} className="panel budget">
          <div className="split">
            <div>
              <h2>{budget.service || 'Entire workspace'}</h2>
              <p>{monthLabel(budget.month)} · Warning at {budget.threshold}%</p>
            </div>
            <span className={budget.status === 'on track' ? 'role' : 'warning'}>
              {budget.status}
            </span>
          </div>
          <div className="meter">
            <span style={{ width: Math.max(0, Math.min(100, budget.percent)) + '%' }} />
          </div>
          <div className="split">
            <strong>{money(budget.spent, currency)} of {money(budget.amount, currency)} · {budget.percent}%</strong>
            <p>{money(Math.abs(budget.remaining), currency)} {budget.remaining < 0 ? 'over' : 'left'}</p>
          </div>
          {canEdit && (
            <div className="actions">
              <button className="secondary" disabled={busy} onClick={() => edit(budget)}>Edit</button>
              <button className="remove" disabled={busy} onClick={() => remove(budget)}>Delete</button>
            </div>
          )}
        </section>
      ))}
    </>
  )
}
