import { Link } from 'react-router-dom'
import { ChevronDown, Zap } from 'lucide-react'
import { money } from '../format'
import Deployment from './Deployment'

export default function Spikes({ spikes, repo, workspace }) {
  const { currency } = workspace
  return (
    <section className="panel spikes" id="spikes">
      <div className="split">
        <h2>Cost spikes <span>{spikes.length}</span></h2>
        <Link to={`/workspaces/${workspace.id}/deployments`}>Deployment history</Link>
      </div>
      <p>A service must rise by at least 50% and {money(5, currency)} above its prior seven-day average.
        At least three billed days are required.</p>
      {spikes.length === 0 && <p className="quiet">No spikes in this selection.</p>}
      {spikes.map(spike => (
        <details key={spike.day + spike.service}>
          <summary>
            <Zap size={16} />
            <strong>{spike.service}</strong>
            <time>{spike.day}</time>
            <span className="warning">+{money(spike.increase, currency)}</span>
            <span>{spike.deployments.length} {spike.deployments.length === 1 ? 'deployment' : 'deployments'}</span>
            <ChevronDown size={17} />
          </summary>
          <p>{money(spike.cost, currency)} billed against an average of {money(spike.baseline, currency)} over {spike.count} reported days.</p>
          {!repo && <p>Link a GitHub repository to compare this spike with deployments.</p>}
          {repo && !spike.deployments.length && <p>No matching successful deployments in synced history.</p>}
          {spike.deployments.length > 0 && (
            <>
              <p>Successful deployments on the same or previous UTC day. Timing alone cannot establish a cause.</p>
              {spike.deployments.map(item => (
                <Deployment key={item.githubId} repo={repo} item={item} />
              ))}
            </>
          )}
        </details>
      ))}
    </section>
  )
}
