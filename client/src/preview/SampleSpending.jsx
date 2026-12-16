import { useState } from 'react'
import { useWorkspaces } from '../context/workspaces'
import './SampleSpending.css'

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const services = [
  { name: 'Compute', costs: [82, 114, 96, 181, 145, 64, 57] },
  { name: 'Database', costs: [38, 44, 47, 65, 53, 41, 38] },
  { name: 'Storage', costs: [24, 25, 25, 29, 29, 30, 30] },
]

function sum(values) {
  return values.reduce((total, value) => total + value, 0)
}

const totals = days.map((day, index) => {
  const dailyCosts = services.map(service => service.costs[index])
  return sum(dailyCosts)
})

export default function SampleSpending() {
  const { workspace } = useWorkspaces()
  const [selected, setSelected] = useState(null)
  const currency = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: workspace.currency,
    maximumFractionDigits: 0,
  })

  const peak = Math.max(...totals)
  const total = selected === null ? sum(totals) : totals[selected]

  return (
    <>
      <h1>Cloud spending</h1>
      <p>{workspace.name} · Sample week · {workspace.currency}</p>
      <div className="sample-spending">
        <section className="panel">
          <h2>Daily spend</h2>
          <p>Select a day to see its breakdown.</p>
          <div className="daily-chart">
            {days.map((day, index) => (
              <button key={day} aria-pressed={selected === index}
                onClick={() => setSelected(selected === index ? null : index)}>
                <strong>{currency.format(totals[index])}</strong>
                <span style={{ height: 155 * totals[index] / peak }} />
                {day}
              </button>
            ))}
          </div>
        </section>
        <section className="panel" aria-live="polite">
          <div className="spend-period">
            <h2>{selected === null ? 'Full week' : days[selected] + ' total'}</h2>
            {selected !== null && <button onClick={() => setSelected(null)}>Full week</button>}
          </div>
          <strong className="spend-total">{currency.format(total)}</strong>
          {services.map(service => {
            const amount = selected === null ? sum(service.costs) : service.costs[selected]
            return (
              <div className="service-cost" key={service.name}>
                <span>{service.name}</span>
                <strong>{currency.format(amount)}</strong>
                <progress value={amount} max={total} aria-label={service.name} />
              </div>
            )
          })}
        </section>
      </div>
    </>
  )
}
