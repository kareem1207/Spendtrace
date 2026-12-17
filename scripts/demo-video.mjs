// Run with Node 24 from the repository root: node scripts/demo-video.mjs
// Requires the client/server dependencies, Playwright's FFmpeg recorder, Edge
// on Windows (Chromium elsewhere), and ffmpeg on PATH or in FFMPEG_PATH.
import { execFileSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { once } from 'node:events'
import { mkdir, stat, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { setTimeout as pause } from 'node:timers/promises'
import helpers from '../server/test/helpers.js'

const client = fileURLToPath(new URL('../client/', import.meta.url))
const require = createRequire(new URL('../client/package.json', import.meta.url))
const { chromium, expect } = require('@playwright/test')
const { createServer } = require('vite')
const request = createRequire(new URL('../server/package.json', import.meta.url))('supertest')
const output = path.resolve(client, '../docs/demo')
const raw = path.join(output, 'raw')
const size = { width: 1280, height: 720 }
const origin = 'http://127.0.0.1:5188'
const email = 'demo@example.com'
const password = randomBytes(12).toString('hex')
const ffmpeg = process.env.FFMPEG_PATH || 'ffmpeg'
const duration = 105
const cues = []

async function tour(page) {
  const recordingStart = performance.now()
  await page.goto(origin + '/login')
  await page.getByText('Welcome back').waitFor()
  // Leave the bottom 60 pixels clear for captions and keep Log out in view.
  await page.addStyleTag({ content: `
    .sidebar { height: 660px }
    .sidebar nav { padding-bottom: 8px }
    .nav-caption { margin-block: 14px 8px }
    .sidebar a { padding-block: 11px }
    .sample-card { padding-bottom: 40px; background-size: 100% 38px }
    .content { padding-bottom: 100px }
    .auth-page { min-height: 660px }
    .auth-content { padding-block: 32px }
  ` })
  await page.evaluate(() => document.fonts.ready)
  await pause(600)
  const start = performance.now()
  async function at(seconds, line) {
    const delay = seconds * 1000 - (performance.now() - start)
    if (delay < -900) throw new Error('Tour fell behind at ' + seconds + 's')
    await pause(Math.max(0, delay))
    if (line) {
      cues.push({ seconds, line })
      console.log(seconds, line)
    }
  }
  const nav = page.getByRole('navigation')
  async function open(name) {
    const link = nav.getByRole('link', { name, exact: true })
    await link.hover()
    await pause(350)
    await link.click()
    await page.evaluate(() => window.scrollTo(0, 0))
  }
  async function focusOn(selector, offset = 28) {
    await page.locator(selector).first().evaluate((element, inset) => {
      window.scrollBy({ top: element.getBoundingClientRect().top - inset, behavior: 'smooth' })
    }, offset)
    await pause(750)
  }

  await at(0, 'Sign in with a demo account')
  await at(1)
  await page.getByLabel('Email address').pressSequentially(email, { delay: 65 })
  await at(3)
  await page.locator('#password').fill(password)
  await at(5)
  await page.getByRole('button', { name: 'Log in' }).click()
  const preview = page.getByText('Preview sample data')
  await preview.waitFor()
  await at(6, 'Open Orbit Cloud with 14 days of sample billing data')
  await preview.hover()
  await at(10)
  await preview.click()
  await expect(page.locator('.metrics')).toContainText('$2,917.00')
  await at(11, 'Compare total spend, the daily average and the peak day')
  await at(17, 'Orange bars mark days with a cost spike')
  await focusOn('.metrics')
  const bars = page.locator('.bars button')
  await expect(bars).toHaveCount(14)
  const dates = await bars.evaluateAll(items => items.map(item => item.ariaLabel.slice(0, 10)))
  await bars.nth(9).hover()

  await at(23, 'Narrow the report to the last seven billed days')
  await focusOn('header', 0)
  const filters = page.locator('.filter-panel summary')
  await filters.click()
  await at(25)
  await page.getByLabel('Start date').fill(dates[7])
  await at(26)
  await page.getByLabel('End date').fill(dates[13])
  await at(28)
  await page.getByText('Apply filters').click()
  await expect(bars).toHaveCount(7)
  await filters.click()
  await at(29)
  await focusOn('.metrics')
  const peak = page.getByRole('button', { name: /\$365\.00 spike/ })
  await at(33, 'Select the $365 peak to see what each service cost that day')
  await peak.hover()
  await at(35)
  await peak.click()
  await expect(page.locator('.ring')).toContainText('$365.00')
  await at(40, 'Group the same day’s charges by cloud provider')
  await page.getByLabel('Group spending by').selectOption('provider')
  await expect(page.locator('.breakdown')).toContainText('Google Cloud')

  await at(46, 'Import a FOCUS billing CSV')
  await open('Billing imports')
  await page.getByText('cloud-usage.csv').waitFor()
  await at(51, 'Check the file’s dates, row count and total in import history')
  await focusOn('.record', 360)
  await at(56, 'Set monthly limits for a workspace or an individual service')
  await open('Budgets')
  await expect(page.locator('.budget .warning')).toHaveCount(2)
  await at(61, 'Both budgets have crossed their warning thresholds')
  await focusOn('.budget', 88)

  await at(68, 'Follow the spike count back to the affected services')
  await open('Dashboard')
  const spikes = page.locator('.metrics a')
  await spikes.hover()
  await at(71)
  await spikes.click()
  await focusOn('.spikes')
  const compute = page.locator('.spikes summary').filter({ hasText: 'Compute' })
  await compute.hover()
  await at(75, 'Compute rose from a $93 daily average to $239')
  await compute.click()
  await expect(page.locator('.spikes details[open] .deployment')).toContainText('fe191c35')
  await focusOn('.spikes')
  await at(81, 'The matching GitHub deployment succeeded the previous UTC day')
  await at(88, 'Admins manage workspace members and their roles')
  await open('Settings')
  await page.getByText('Sample members (4)').waitFor()
  await at(91)
  await focusOn('.members', 134)
  await at(93, 'Finance can edit budgets while engineers have read-only access')
  await at(99, 'Log out of Spendtrace')
  await page.locator('.logout').hover()
  await at(101)
  await page.locator('.logout').click()
  await page.getByText('Welcome back').waitFor()
  await at(duration)
  return (start - recordingStart) / 1000
}

// Use the same cue boundaries for the SRT and the caption images. This works
// with FFmpeg builds that support overlay but lack libass and drawtext.
async function captions(browser) {
  const strip = await browser.newPage({ viewport: { width: size.width, height: 60 } })
  await strip.setContent(`<style>
    body { margin: 0; display: grid; place-items: center; height: 100vh;
      background: #1e203c; color: white; font: 600 24px "Segoe UI", sans-serif }
  </style><div></div>`)
  const time = s => new Date(s * 1000).toISOString().slice(11, 23).replace('.', ',')
  const srt = []
  const frames = []
  for (const [index, { seconds, line }] of cues.entries()) {
    const end = cues[index + 1]?.seconds ?? duration
    srt.push(`${index + 1}\n${time(seconds)} --> ${time(end)}\n${line}\n`)
    await strip.locator('div').evaluate((el, text) => { el.textContent = text }, line)
    const file = 'caption-' + index + '.png'
    await strip.screenshot({ path: path.join(raw, file) })
    frames.push(`file '${file}'\nduration ${end - seconds}`)
  }
  await strip.close()
  await writeFile(path.join(output, 'demo.srt'), srt.join('\n'))
  await writeFile(path.join(raw, 'captions.ffconcat'), frames.join('\n') + '\n')
}

async function exportVideo(recording, offset) {
  const encoders = execFileSync(ffmpeg, ['-hide_banner', '-encoders'], { encoding: 'utf8' })
  const codec = encoders.includes('libx264 ')
    ? ['-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-maxrate', '680k', '-bufsize', '1200k']
    : ['-c:v', 'h264_mf', '-rate_control', 'pc_vbr', '-b:v', '570k', '-maxrate', '690k']
  const file = path.join(output, 'spendtrace-demo.mp4')
  // Trim from the beginning so recorder shutdown latency cannot shift the cues.
  execFileSync(ffmpeg, [
    '-y', '-hide_banner', '-loglevel', 'error', '-ss', String(offset), '-i', recording,
    '-f', 'concat', '-i', path.join(raw, 'captions.ffconcat'),
    '-filter_complex', '[0:v]setpts=PTS-STARTPTS,fps=25,scale=in_range=full:out_range=tv[app];[app][1:v]overlay=0:660',
    '-t', String(duration), '-an', '-map_metadata', '-1', '-pix_fmt', 'yuv420p',
    ...codec, '-movflags', '+faststart', file,
  ], { stdio: 'inherit' })
  const bytes = (await stat(file)).size
  if (bytes >= 10_000_000) throw new Error('Export exceeds 10 MB')
  console.log(file, bytes, 'bytes')
}

await mkdir(raw, { recursive: true })
const { app, stop } = await helpers.startDatabase()
let api, vite, browser
try {
  const account = await request(app).post('/api/auth/register')
    .send({ name: 'Demo User', email, password }).expect(201)
  await helpers.api(app, account.body)('post', '/api/workspaces')
    .send({ name: 'Orbit Cloud' }).expect(201)
  api = app.listen(0, '127.0.0.1')
  await once(api, 'listening')
  const apiOrigin = 'http://127.0.0.1:' + api.address().port
  vite = await createServer({
    root: client, envDir: false,
    define: { 'import.meta.env.VITE_API_URL': JSON.stringify(apiOrigin + '/api') },
    server: { host: '127.0.0.1', port: 5188, strictPort: true, hmr: false },
  })
  await vite.listen()
  browser = await chromium.launch({ channel: process.platform === 'win32' ? 'msedge' : undefined })
  const context = await browser.newContext({
    viewport: size, recordVideo: { dir: raw, size }, locale: 'en-US',
    timezoneId: 'America/New_York', serviceWorkers: 'block',
  })
  await context.route('**/*', route => {
    const url = new URL(route.request().url())
    return [origin, apiOrigin].includes(url.origin) ? route.continue() : route.abort()
  })
  const page = await context.newPage()
  page.setDefaultTimeout(8000)
  const offset = await tour(page)
  await context.close()
  await captions(browser)
  await exportVideo(await page.video().path(), offset)
} finally {
  await browser?.close()
  await vite?.close()
  api?.close()
  await stop()
}
