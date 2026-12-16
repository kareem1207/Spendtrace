import { useMemo, useState } from 'react'
import { money } from '../format'
import useWorkspaceApi from '../hooks/useWorkspaceApi'
import useWorkspaceData from '../hooks/useWorkspaceData'
import LoadState from './LoadState'
import Breakdown from './Breakdown'

function DayBreakdown({ filters, day, dimension, currency }) {
  const { getReport } = useWorkspaceApi()
  const range = useMemo(() => ({ ...filters, start: day, end: day }), [filters, day])
  const { data, retry, error, busy } = useWorkspaceData(getReport, range)
  if (!data || busy) {
    return <LoadState error={error} retry={retry} />
  }
  return <Breakdown data={data} dimension={dimension} currency={currency} />
}

export default function CostCharts({ data, currency, filters }) {
  const [dimension, setDimension] = useState('service')
  const [selected, setSelected] = useState(null)
  const { days, spikes } = data
  const day = days.find(item => item.name === selected)
  const flagged = new Set(spikes.map(item => item.day))
  let maximum = 0
  let minimum = 0
  for (const item of days) {
    const amount = item.cost * currency.rate
    maximum = Math.max(maximum, amount)
    minimum = Math.min(minimum, amount)
  }
  // Round the range so the grid has readable labels, including for credits.
  const interval = (maximum - minimum || 1) / 4
  const unit = 10 ** Math.floor(Math.log10(interval))
  const step = Math.ceil(interval / unit) * unit
  const highestTick = Math.ceil(maximum / step)
  const lowestTick = Math.floor(minimum / step)
  maximum = highestTick * step
  minimum = lowestTick * step
  const ticks = []
  const count = highestTick - lowestTick
  for (let index = highestTick; index >= lowestTick; index--) {
    ticks.push(index * step)
  }
  const axis = new Intl.NumberFormat(currency.locale, {
    style: 'currency', currency: currency.code, notation: 'compact', maximumSignificantDigits: 3,
  })
  const scale = 100 / (maximum - minimum || 1)
  const zero = -minimum * scale
  const shortDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })

  return (
    <div className="charts">
      <section className="panel daily">
        <div className="split">
          <h2>Daily spend</h2>
          <div className="legend">
            <span>Spend</span>
            {flagged.size > 0 && <span className="flagged">Spike</span>}
            {minimum < 0 && <span className="credit">Credit</span>}
          </div>
        </div>
        <div className="chart-caption" aria-live="polite">
          {day ? (
            <>
              {day.name} · {money(day.cost, currency)}
              <button className="text-button" onClick={() => setSelected(null)}>Full period</button>
            </>
          ) : 'Select a day to explore its costs.'}
        </div>
        <div className="chart-frame">
          <div className="axis" aria-hidden="true">
            {ticks.map(value => <span key={value}>{axis.format(value)}</span>)}
          </div>
          <div className="bar-scroll">
            <div className="bars">
              {days.map(item => {
                const amount = money(item.cost, currency)
                const cost = item.cost * currency.rate
                const bottom = zero + Math.min(0, cost) * scale
                const height = Math.abs(cost) * scale
                const spike = flagged.has(item.name)
                const style = item.cost < 0 ? 'credit' : spike ? 'flagged' : ''
                const label = shortDate.format(new Date(item.name))
                return (
                  <button key={item.name} type="button" aria-pressed={item.name === selected}
                    aria-label={item.name + ' ' + amount + (spike ? ' spike' : '')}
                    onClick={() => setSelected(item.name === selected ? null : item.name)}>
                    <span className="bar-track" style={{ backgroundSize: '100% ' + (100 / (count || 1)) + '%' }}>
                      <span className="baseline" style={{ bottom: zero + '%' }} />
                      <span className={'bar ' + style} style={{ bottom: bottom + '%', height: height + '%' }}>
                        <span>{amount}</span>
                      </span>
                    </span>
                    <span className="day-label">{label}</span>
                    <span className="short-day">{item.name.slice(8)}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </section>
      <section className="panel mix">
        <div className="split">
          <h2>Breakdown</h2>
          <select aria-label="Group spending by" value={dimension} onChange={event => setDimension(event.target.value)}>
            <option value="service">Service</option>
            <option value="provider">Provider</option>
            <option value="account">Account</option>
            <option value="region">Region</option>
          </select>
        </div>
        {day ? (
          <DayBreakdown filters={filters} day={day.name} dimension={dimension} currency={currency} />
        ) : <Breakdown data={data} dimension={dimension} currency={currency} />}
      </section>
    </div>
  )
}
