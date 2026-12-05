// E2E: fresh visitor → pick Hindi → continue → wrong code is refused → demo code signs in → Home in Hindi.
import { chromium } from 'playwright-core'
import { homedir } from 'node:os'
const out = process.argv[2]
const b = await chromium.launch({ executablePath: homedir() + '/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome' })
const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, reducedMotion: 'reduce' })
const p = await c.newPage()
const errors = []
p.on('pageerror', (e) => errors.push(String(e)))
p.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
const step = async (name) => { await p.waitForTimeout(500); await p.screenshot({ path: `${out}/flow-${name}.png` }); console.log('·', name, p.url().replace('http://localhost:5173', '')) }

await p.goto('http://localhost:5173/', { waitUntil: 'networkidle' })
await p.getByRole('radio', { name: /हिंदी/ }).click()
await step('1-welcome-hindi')
await p.getByRole('button', { name: 'आगे बढ़ें' }).click()
await p.waitForURL('**/login')
await p.getByRole('textbox').fill('si8041203')
await p.getByRole('button', { name: 'कोड भेजें' }).click()
await step('2-otp')
await p.keyboard.type('111111')
await p.waitForTimeout(900)
const alert = await p.getByRole('alert').textContent().catch(() => null)
await step('3-wrong-code')
await p.keyboard.type('246810')
await p.waitForURL('**/app/home', { timeout: 5000 })
await p.waitForTimeout(800)
await step('4-home-hindi')
const lang = await p.evaluate(() => document.documentElement.lang)
console.log(JSON.stringify({ wrongCodeAlert: alert, htmlLang: lang, errors }))
await b.close()
process.exit(errors.length ? 1 : 0)
