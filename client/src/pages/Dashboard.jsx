import { useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { getReport } from '../api/billing'
import useWorkspaceData from '../hooks/useWorkspaceData'
import { money, monthLabel } from '../format'
import LoadState from '../components/LoadState'
import CostFilters from '../components/CostFilters'
import CostCharts from '../components/CostCharts'
import Spikes from '../components/Spikes'
import SampleSpending from '../preview/SampleSpending'

function Spending() {
  const [filters, setFilters] = useState({})
  const { workspace, data, busy, error, retry } = useWorkspaceData(getReport, filters)
  const path = '/workspaces/' + workspace.id
  const currency = workspace.currency

  if (!data) {
    return <LoadState error={error} retry={retry} />
  }
  const alerts = data.budgets.filter(item => item.status !== 'on track')
  const hasImports = data.options.service.length > 0
  const days = data.days

  return (
    <>
      <h1>Cloud spending</h1>
      <p>{workspace.name} · {currency} · UTC</p>
      {alerts.length > 0 && (
        <section className="alerts" role="status">
          <Link to={path + '/budgets'}>Monthly budget alerts</Link>
          {alerts.map(item => (
            <p key={item.id}>{monthLabel(item.month)} · {item.service || 'Entire workspace'} · {item.percent}% used · {item.status}</p>
          ))}
        </section>
      )}
      {!hasImports ? (
        <section className="panel empty-report">
          <img src="/favicon.svg" alt="" width="48" height="48" />
          <h2>Upload a billing CSV to get started</h2>
          {workspace.role === 'engineer'
            ? <p>Ask a finance member or admin to import your first file.</p>
            : <Link className="primary-link" to={path + '/imports'}>Go to billing imports</Link>}
        </section>
      ) : (
        <>
          <details className="panel filter-panel">
            <summary>
              Filter spending
              <span>{Object.keys(filters).length ? Object.values(filters).join(' · ') : 'All dates and services'}</span>
            </summary>
            <CostFilters options={data.options} busy={busy} onApply={setFilters} />
          </details>
          {busy && <p role="status">Updating spending…</p>}
          {!days.length && <p>No charges match these filters.</p>}
          {days.length > 0 && (
            <>
              <div className="metrics">
                <div>
                  <span>Total billed</span>
                  <strong>{money(data.total, currency)}</strong>
                  <span>{days[0].name} – {days.at(-1).name}</span>
                </div>
                <div>
                  <span>Daily average</span>
                  <strong>{money(data.total / days.length, currency)}</strong>
                  <span>{days.length} billed {days.length === 1 ? 'day' : 'days'}</span>
                </div>
                <div>
                  <span>Cost spikes</span>
                  <strong>{data.spikes.length}</strong>
                  <span>{data.groups.service.length} {data.groups.service.length === 1 ? 'service' : 'services'}</span>
                </div>
              </div>
              <CostCharts data={data} currency={currency} />
              <Spikes spikes={data.spikes} workspace={workspace} repo={data.repo} />
            </>
          )}
        </>
      )}
    </>
  )
}

export default function Dashboard() {
  const { preview } = useOutletContext()
  if (import.meta.env.DEV && preview) {
    return <SampleSpending />
  }
  return <Spending />
}
