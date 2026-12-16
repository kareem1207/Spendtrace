import { createServer } from 'vite'
import helpers from '../../server/test/helpers.js'

const { app, stop } = await helpers.startDatabase()

// Simulate external providers. The browser uses the real Spendtrace API.
const originalFetch = global.fetch
global.fetch = async (url, options) => {
  if (String(url).startsWith('https://api.frankfurter.dev/v2/rates?')) {
    const date = new Date().toISOString().slice(0, 10)
    const quotes = { INR: 90, CNY: 7, GBP: 0.8 }
    return Response.json(Object.entries(quotes).map(([quote, rate]) => ({
      base: 'USD', quote, rate, date,
    })))
  }
  if (!String(url).startsWith('https://api.github.com/')) {
    return originalFetch(url, options)
  }
  if (url.includes('/statuses')) {
    return Response.json([{ state: 'success', created_at: '2026-12-03T20:00:00Z' }])
  }
  return Response.json([{
    id: 42, environment: 'production', ref: 'main', sha: 'd31df24e3140',
    created_at: '2026-12-03T19:00:00Z', creator: { login: 'dev' },
  }])
}

const api = app.listen(5088, '127.0.0.1')
const vite = await createServer({
  envDir: false,
  define: { 'import.meta.env.VITE_API_URL': JSON.stringify('http://127.0.0.1:5088/api') },
  server: { host: '127.0.0.1', port: 5188, strictPort: true },
})
await vite.listen()

async function close() {
  api.close()
  await vite.close()
  await stop()
  process.exit(0)
}
process.on('SIGTERM', close)
process.on('SIGINT', close)
