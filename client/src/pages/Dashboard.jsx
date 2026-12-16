import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BellRing, ChevronRight, SlidersHorizontal } from 'lucide-react'
import useWorkspaceApi from '../hooks/useWorkspaceApi'
import useWorkspaceData from '../hooks/useWorkspaceData'
import { monthLabel } from '../format'
import { useCurrency } from '../context/currency'
import LoadState from '../components/LoadState'
import CostFilters from '../components/CostFilters'
import CostCharts from '../components/CostCharts'
import Metrics from '../components/Metrics'
import Spikes from '../components/Spikes'

export default function Dashboard() {
  const [filters, setFilters] = useState({})
  const { getReport } = useWorkspaceApi()
  const { currency } = useCurrency()
  const { workspace, data, busy, error, retry } = useWorkspaceData(getReport, filters)
  const path = '/workspaces/' + workspace.id

  if (!data) {
    return <LoadState error={error} retry={retry} />
  }
  const alerts = data.budgets.filter(item => item.status !== 'on track')
  const hasImports = data.options.service.length > 0
  const { days } = data
  const active = Object.values(filters)
  return (
    <>
      <div className="report-heading">
        <div>
          <h1>Cloud spending</h1>
          <p>{workspace.name} · {currency.code} · UTC</p>
        </div>
        {hasImports && (
          <details className="filter-panel">
            <summary>
              <SlidersHorizontal size={17} /> Filter spending {active.length > 0 && '(' + active.length + ')'}
            </summary>
            <CostFilters options={data.options} busy={busy} onApply={setFilters} />
          </details>
        )}
      </div>
      {active.length > 0 && <p className="applied-filters">{active.join(' · ')}</p>}
      {alerts.length > 0 && (
        <section className="alerts" role="status">
          <BellRing size={18} />
          <div>
            <Link to={path + '/budgets'}>Monthly budget alerts</Link>
            {alerts.map(item => (
              <span key={item.id}>{monthLabel(item.month)} · {item.service || 'Entire workspace'} · {item.percent}% used · {item.status}</span>
            ))}
          </div>
          <ChevronRight size={18} />
        </section>
      )}
      {!hasImports && (
        <section className="panel empty-report">
          <img src="/favicon.svg" alt="" width="48" height="48" />
          <h2>Upload a billing CSV to get started</h2>
          {workspace.role === 'engineer'
            ? <p>Ask a finance member or admin to import your first file.</p>
            : <Link className="primary-link" to={path + '/imports'}>Go to billing imports</Link>}
        </section>
      )}
      {busy && <p role="status">Updating spending…</p>}
      {hasImports && !days.length && <p className="panel">No charges match these filters.</p>}
      {days.length > 0 && (
        <>
          <Metrics data={data} currency={currency} />
          <CostCharts data={data} currency={currency} filters={filters} />
          <Spikes spikes={data.spikes} workspace={workspace} repo={data.repo} currency={currency} />
        </>
      )}
    </>
  )
}
