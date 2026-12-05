// Welcome screen needs a fresh visitor (not onboarded), which shot.mjs never is.
import { chromium } from 'playwright-core'
import { homedir } from 'node:os'
const out = process.argv[2]
const lang = process.argv[3] ?? 'en'
const b = await chromium.launch({ executablePath: homedir() + '/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome' })
for (const theme of ['light', 'dark']) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, colorScheme: theme, reducedMotion: 'reduce' })
  await c.addInitScript(({ lang, theme }) => localStorage.setItem('sw-prefs', JSON.stringify({ state: { language: lang, theme, onboarded: false }, version: 1 })), { lang, theme })
  const p = await c.newPage()
  const errors = []
  p.on('pageerror', (e) => errors.push(String(e)))
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  await p.goto('http://localhost:5173/', { waitUntil: 'networkidle' })
  await p.waitForTimeout(700)
  await p.screenshot({ path: `${out}/welcome.${lang}.${theme}.png` })
  console.log(errors.length ? `✗ ${theme} ${errors.join(' | ')}` : `✓ welcome ${theme} (${p.url()})`)
  await c.close()
}
await b.close()
