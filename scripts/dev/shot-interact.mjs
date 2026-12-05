// Screenshot states that need a tap: the ☰ portal menu and the 2nd post-login ad.
// Usage: node scripts/dev/shot-interact.mjs <outDir> [lang]
import { mkdirSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { chromium } from 'playwright-core'

const out = process.argv[2] ?? 'shots-interact'
const lang = process.argv[3] ?? 'en'
const BASE = process.env.BASE ?? 'http://localhost:5173'
mkdirSync(out, { recursive: true })

const executablePath = process.env.CHROME_PATH ?? join(homedir(), '.cache/ms-playwright/chromium-1248/chrome-linux64/chrome')
const browser = await chromium.launch({ executablePath })
const errors = []
async function session(offer) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, reducedMotion: 'reduce' })
  await ctx.addInitScript(
    ({ lang, offer }) => {
      localStorage.setItem('sw-prefs', JSON.stringify({ state: { language: lang, theme: 'light', onboarded: true, balanceHidden: false }, version: 1 }))
      localStorage.setItem('sw-session', JSON.stringify({ state: { memberId: 'SI8041203', offerPending: offer }, version: 1 }))
    },
    { lang, offer },
  )
  const page = await ctx.newPage()
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  page.on('pageerror', (e) => errors.push(String(e)))
  return page
}

// 1. Portal menu, with My Commission expanded
let page = await session(false)
await page.goto(`${BASE}/app/home`, { waitUntil: 'networkidle' })
await page.locator('button[aria-haspopup="dialog"]').first().tap()
await page.waitForTimeout(600)
await page.locator('nav summary').nth(2).tap()
await page.waitForTimeout(300)
await page.screenshot({ path: join(out, `menu.${lang}.png`) })
console.log('✓ menu')

// 2. Second ad
page = await session(true)
await page.goto(`${BASE}/app/home`, { waitUntil: 'networkidle' })
await page.waitForTimeout(700)
await page.locator('[role="tab"]').nth(1).tap()
await page.waitForTimeout(500)
await page.screenshot({ path: join(out, `ad2.${lang}.png`) })
console.log('✓ ad2')

await browser.close()
if (errors.length) {
  console.error('console errors:\n' + errors.join('\n'))
  process.exit(1)
}
