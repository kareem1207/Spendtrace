const services = [
  {
    service: 'Compute', provider: 'AWS', account: 'Production', region: 'us-east-1',
    daily: [82, 91, 75, 114, 96, 85, 67, 98, 116, 239, 135, 109, 83, 95],
  },
  {
    service: 'Database', provider: 'Google Cloud', account: 'Production', region: 'us-central1',
    daily: [49, 47, 56, 44, 52, 48, 41, 53, 60, 65, 53, 45, 49, 54],
  },
  {
    service: 'Storage', provider: 'Azure', account: 'Data', region: 'westus',
    daily: [24, 25, 25, 29, 30, 32, 30, 29, 36, 37, 41, 39, 32, 30],
  },
  {
    service: 'Networking', provider: 'AWS', account: 'Staging', region: 'us-east-1',
    daily: [15, 17, 15, 18, 48, 20, 14, 18, 22, 24, 17, 14, 17, 18],
  },
]

export function sampleData(currency) {
  // Keep all 14 days in one completed or ongoing billing month.
  const end = new Date()
  if (end.getUTCDate() < 14) {
    end.setUTCDate(0)
  }
  const days = []
  for (let offset = 13; offset >= 0; offset--) {
    const date = new Date(end.getTime() - offset * 86400000)
    days.push(date.toISOString().slice(0, 10))
  }
  const start = days[0]
  const month = start.slice(0, 7)
  const charges = []
  let total = 0
  for (const { daily, ...labels } of services) {
    daily.forEach((cost, index) => {
      charges.push({ ...labels, cost, day: days[index] })
      total += cost
    })
  }

  const file = {
    id: 'sample-file', filename: 'cloud-usage.csv', uploadedBy: 'Maya Chen',
    start, end: days.at(-1), createdAt: end.toISOString(), currency,
    rowCount: charges.length, total, charges,
  }
  const budgets = [
    { id: 'workspace', month, service: '', amount: 3600, threshold: 80 },
    { id: 'compute', month, service: 'Compute', amount: 1600, threshold: 85 },
  ]

  function release(index, sha, environment, actor) {
    const time = days[index] + 'T09:30:00Z'
    return {
      githubId: sha, sha, environment, actor, ref: 'main', state: 'success',
      createdAt: time, succeededAt: time, simulated: true,
    }
  }
  const deployments = [
    release(12, '1f743b28', 'staging', 'noah'),
    release(8, 'fe191c35', 'production', 'maya'),
    release(4, 'ce934f7b', 'staging', 'priya'),
  ]
  return { file, budgets, deployments }
}
