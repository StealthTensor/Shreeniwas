// Screenshot gate. Usage:
//   node scripts/shot.mjs [--base http://localhost:5173] [--out shots] [--lang en] [--theme light|dark|both]
//                         [--guest] [--full] [--desktop] /app/home /app/commission ...
// Signs in as the demo member (unless --guest), captures each route at iPhone size,
// and fails if the page logs a console error or throws.
import { mkdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { chromium } from 'playwright-core'

const args = process.argv.slice(2)
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`)
  return i >= 0 ? args.splice(i, 2)[1] : fallback
}
const flag = (name) => {
  const i = args.indexOf(`--${name}`)
  return i >= 0 ? (args.splice(i, 1), true) : false
}

const base = opt('base', 'http://localhost:5173')
const out = opt('out', 'shots')
const lang = opt('lang', 'en')
const themeArg = opt('theme', 'light')
const guest = flag('guest')
const full = flag('full')
const desktop = flag('desktop')
const offer = flag('offer')
const routes = args.length ? args : ['/app/home']
const themes = themeArg === 'both' ? ['light', 'dark'] : [themeArg]
const executablePath = process.env.CHROME_PATH ?? join(homedir(), '.cache/ms-playwright/chromium-1248/chrome-linux64/chrome')

mkdirSync(out, { recursive: true })
const browser = await chromium.launch({ executablePath })
let failures = 0

for (const theme of themes) {
  const context = await browser.newContext({
    viewport: desktop ? { width: 1440, height: 900 } : { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: !desktop,
    hasTouch: !desktop,
    colorScheme: theme,
    reducedMotion: 'reduce',
  })
  await context.addInitScript(
    ({ lang, theme, guest, offer }) => {
      localStorage.setItem('sw-prefs', JSON.stringify({ state: { language: lang, theme, onboarded: true, balanceHidden: false }, version: 1 }))
      if (!guest) localStorage.setItem('sw-session', JSON.stringify({ state: { memberId: 'SI8041203', offerPending: offer }, version: 1 }))
    },
    { lang, theme, guest, offer },
  )
  const page = await context.newPage()
  for (const route of routes) {
    const errors = []
    const onConsole = (m) => m.type() === 'error' && errors.push(m.text())
    const onError = (e) => errors.push(String(e))
    page.on('console', onConsole)
    page.on('pageerror', onError)
    await page.goto(base + route, { waitUntil: 'networkidle' })
    await page.waitForTimeout(900) // mock API latency + entrance motion
    const name = `${route.replace(/^\//, '').replace(/[/:]/g, '_') || 'root'}.${lang}.${theme}${desktop ? '.desktop' : ''}.png`
    await page.screenshot({ path: join(out, name), fullPage: full })
    page.off('console', onConsole)
    page.off('pageerror', onError)
    if (errors.length) {
      failures++
      console.error(`✗ ${route} [${theme}]\n  ${errors.join('\n  ')}`)
    } else console.log(`✓ ${route} [${theme}] → ${join(out, name)}`)
  }
  await context.close()
}
await browser.close()
process.exit(failures ? 1 : 0)
