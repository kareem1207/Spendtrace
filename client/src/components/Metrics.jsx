import { Activity, CalendarDays, Coins, Zap } from 'lucide-react'
import { money } from '../format'

export default function Metrics({ data, currency }) {
  const { days, groups, total, spikes } = data
  const peak = days.reduce((high, item) => item.cost > high.cost ? item : high)
  const date = new Intl.DateTimeFormat('en-US', {
    year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC',
  })
  return (
    <div className="metrics">
      <div>
        <span><Coins /> Total billed</span>
        <strong>{money(total, currency)}</strong>
        <small>{date.formatRange(new Date(days[0].name), new Date(days.at(-1).name))}</small>
      </div>
      <div>
        <span><CalendarDays /> Daily average</span>
        <strong>{money(total / days.length, currency)}</strong>
        <small>{days.length} billed {days.length === 1 ? 'day' : 'days'}</small>
      </div>
      <div>
        <span><Activity /> Peak spend</span>
        <strong>{money(peak.cost, currency)}</strong>
        <small>{date.format(new Date(peak.name))}</small>
      </div>
      <a href="#spikes">
        <span><Zap /> Cost spikes</span>
        <strong>{spikes.length}</strong>
        <small>{groups.service.length} {groups.service.length === 1 ? 'service' : 'services'} tracked</small>
      </a>
    </div>
  )
}
