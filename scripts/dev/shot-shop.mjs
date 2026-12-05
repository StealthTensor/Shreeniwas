// Shop screenshot pass with a seeded demo cart, so cart/checkout render filled.
// Usage: node scripts/dev/shot-shop.mjs [--out dir] [--theme light|dark] [--lang en] /app/shop /app/cart ...
import { mkdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { chromium } from 'playwright-core'

const args = process.argv.slice(2)
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`)
  return i >= 0 ? args.splice(i, 2)[1] : fallback
}
const base = opt('base', 'http://localhost:5173')
const out = opt('out', 'shots')
const lang = opt('lang', 'en')
const theme = opt('theme', 'light')
const routes = args.length ? args : ['/app/shop', '/app/cart', '/app/checkout']
const executablePath = process.env.CHROME_PATH ?? join(homedir(), '.cache/ms-playwright/chromium-1248/chrome-linux64/chrome')
const CART = [
  { productId: 'bm-e20', qty: 2 },
  { productId: 'coolant-ll', qty: 1 },
  { productId: 'lube-4t', qty: 1 },
]

mkdirSync(out, { recursive: true })
const browser = await chromium.launch({ executablePath })
const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  colorScheme: theme,
  reducedMotion: 'reduce',
})
await context.addInitScript(
  ({ lang, theme, cart }) => {
    localStorage.setItem('sw-prefs', JSON.stringify({ state: { language: lang, theme, onboarded: true, balanceHidden: false }, version: 1 }))
    localStorage.setItem('sw-session', JSON.stringify({ state: { memberId: 'SI8041203' }, version: 1 }))
    localStorage.setItem('sw-cart', JSON.stringify({ state: { lines: cart }, version: 1 }))
  },
  { lang, theme, cart: CART },
)
const page = await context.newPage()
let failures = 0
for (const route of routes) {
  const errors = []
  page.removeAllListeners('console')
  page.removeAllListeners('pageerror')
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  page.on('pageerror', (e) => errors.push(String(e)))
  await page.goto(base + route, { waitUntil: 'networkidle' })
  await page.waitForTimeout(900)
  const file = join(out, `cart-${route.replace(/^\//, '').replace(/[/:]/g, '_')}-${theme}-${lang}.png`)
  await page.screenshot({ path: file, fullPage: true })
  failures += errors.length ? 1 : 0
  process.stdout.write(`${errors.length ? '✗' : '✓'} ${file}${errors.length ? `\n    ${errors.join('\n    ')}` : ''}\n`)
}
await browser.close()
process.exit(failures ? 1 : 0)
