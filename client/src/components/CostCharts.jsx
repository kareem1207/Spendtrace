import { useState } from 'react'
import { money } from '../format'

export default function CostCharts({ data, currency }) {
  const [dimension, setDimension] = useState('service')
  const [selected, setSelected] = useState(null)
  const { groups, days } = data
  const items = groups[dimension]
  const maxGroup = Math.max(Math.abs(items[0].cost), Math.abs(items.at(-1).cost)) || 1
  const day = days.find(item => item.name === selected)
  let maximum = 0
  let minimum = 0
  for (const item of days) {
    maximum = Math.max(maximum, item.cost)
    minimum = Math.min(minimum, item.cost)
  }
  const scale = 100 / (maximum - minimum || 1)
  const zero = -minimum * scale

  return (
    <div className="charts">
      <section className="panel">
        <h2>Daily spend</h2>
        <p aria-live="polite">{day
          ? day.name + ' · ' + money(day.cost, currency)
          : 'Select a bar to inspect a billed day.'}</p>
        <div className="bar-scroll">
          <div className="bars">
            {days.map(item => {
              const amount = money(item.cost, currency)
              const bottom = zero + Math.min(0, item.cost) * scale
              const height = Math.abs(item.cost) * scale
              return (
                <button key={item.name} type="button" aria-pressed={item.name === selected}
                  title={item.name + ' · ' + amount} aria-label={item.name + ' ' + amount}
                  onClick={() => setSelected(item.name)}>
                  <span className="bar-track">
                    <span className="baseline" style={{ bottom: zero + '%' }} />
                    <span className={item.cost < 0 ? 'bar credit' : 'bar'}
                      style={{ bottom: bottom + '%', height: height + '%' }} />
                  </span>
                  {item.name.slice(5)}
                </button>
              )
            })}
          </div>
        </div>
      </section>
      <section className="panel">
        <div className="split">
          <h2>Breakdown</h2>
          <select aria-label="Group spending by" value={dimension} onChange={event => setDimension(event.target.value)}>
            <option value="service">Service</option>
            <option value="provider">Provider</option>
            <option value="account">Account</option>
            <option value="region">Region</option>
          </select>
        </div>
        <div className="breakdown">
          {items.map(item => (
            <div key={item.name}>
              <div className="split">
                <span>{item.name}</span>
                <strong>{money(item.cost, currency)}</strong>
              </div>
              <div className="meter">
                <span className={item.cost < 0 ? 'credit' : ''}
                  style={{ width: 100 * Math.abs(item.cost) / maxGroup + '%' }} />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
