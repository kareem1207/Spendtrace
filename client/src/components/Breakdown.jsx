import { money } from '../format'

const colors = ['#5e53ed', '#ff8856', '#46a5f7', '#efb72f', '#c26eea', '#7a8ea8']

function ring(items, total) {
  let angle = 0
  const segments = items.map((item, index) => {
    const start = angle
    angle += item.cost / total * 360
    return colors[index % colors.length] + ' ' + start + 'deg ' + angle + 'deg'
  })
  return 'conic-gradient(' + segments.join(', ') + ')'
}

export default function Breakdown({ data, dimension, currency }) {
  const items = data.groups[dimension]
  // A pie cannot represent negative shares. Show signed values for bills with credits.
  const showRing = data.total > 0 && items.every(item => item.cost >= 0)
  return (
    <div className="breakdown">
      <div className="ring" style={{ background: showRing ? ring(items, data.total) : undefined }}>
        <div>
          <span>Net cost</span>
          <strong>{money(data.total, currency)}</strong>
        </div>
      </div>
      <div className="breakdown-list">
        {items.map((item, index) => (
          <div key={item.name}>
            <i style={{ backgroundColor: colors[index % colors.length] }} />
            <span>{item.name}</span>
            <strong>{money(item.cost, currency)}</strong>
            {showRing && <small>{Math.round(item.cost / data.total * 100)}%</small>}
          </div>
        ))}
      </div>
    </div>
  )
}
