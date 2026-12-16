import { utcTime } from '../format'

export default function Deployment({ repo, item }) {
  return (
    <div className="deployment split">
      <div>
        <strong>{item.environment}</strong>
        <p>{item.ref} · {item.simulated ? <code>{item.sha}</code> : <a href={`https://github.com/${repo}/commit/${item.sha}`}
          target="_blank" rel="noreferrer">{item.sha.slice(0, 8)}</a>}
          {item.actor && ' · ' + item.actor}
        </p>
      </div>
      <div>
        <strong>{item.state.replaceAll('_', ' ')}</strong>
        <p>{item.succeededAt ? 'Succeeded ' : 'Created '}{utcTime(item.succeededAt || item.createdAt)}</p>
      </div>
    </div>
  )
}
