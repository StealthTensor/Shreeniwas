// Renders public/og.png (1200×630 link preview): logos, headline, and the live Dashboard in a phone.
// Needs the dev server: `npm run dev`, then `node scripts/dev/og-image.mjs`.
import { readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { chromium } from 'playwright-core'

const BASE = process.env.BASE_URL ?? 'http://localhost:5173'
const dataUri = (file, type) => `data:${type};base64,${readFileSync(file).toString('base64')}`

const browser = await chromium.launch({ executablePath: join(homedir(), '.cache/ms-playwright/chromium-1248/chrome-linux64/chrome') })

const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true })
await phone.addInitScript(() => {
  localStorage.setItem('sw-prefs', JSON.stringify({ state: { language: 'en', theme: 'light', onboarded: true }, version: 1 }))
  localStorage.setItem('sw-session', JSON.stringify({ state: { memberId: 'SI8041203', offerPending: false }, version: 1 }))
})
const app = await phone.newPage()
// The public build has no demo photo (see .gitignore), so the preview shows initials too.
await app.route('**/demo/member-photo.jpg', (route) => route.abort())
await app.goto(`${BASE}/app/home`, { waitUntil: 'networkidle' })
await app.waitForTimeout(1200)
const screen = `data:image/png;base64,${(await app.screenshot()).toString('base64')}`
await phone.close()

const font = (pkg, file) => dataUri(`node_modules/@fontsource-variable/${pkg}/files/${file}`, 'font/woff2')
const fonts = [
  ['Geist', font('geist', 'geist-latin-wght-normal.woff2')],
  ['Noto Sans Devanagari', font('noto-sans-devanagari', 'noto-sans-devanagari-devanagari-wght-normal.woff2')],
  ['Noto Sans Telugu', font('noto-sans-telugu', 'noto-sans-telugu-telugu-wght-normal.woff2')],
  ['Noto Sans Tamil', font('noto-sans-tamil', 'noto-sans-tamil-tamil-wght-normal.woff2')],
]
const logo = dataUri('public/brand/logo.png', 'image/png')
const bio = dataUri('public/brand/bio-mileager.png', 'image/png')
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 })
await page.setContent(`<!doctype html><html><head><style>
  ${fonts.map(([family, src]) => `@font-face { font-family: '${family}'; src: url(${src}) format('woff2'); font-weight: 100 900 }`).join('\n')}
  * { box-sizing: border-box; margin: 0 }
  body { width: 1200px; height: 630px; overflow: hidden; font-family: Geist, 'Noto Sans Devanagari', 'Noto Sans Telugu', 'Noto Sans Tamil', sans-serif; color: #18181b;
    background: radial-gradient(700px 520px at 0% 0%, rgb(140 200 70 / .28), transparent 70%),
                radial-gradient(620px 520px at 100% 100%, rgb(247 148 29 / .16), transparent 70%), #f3f8ec; }
  .dots { position: absolute; inset: 0; background-image: radial-gradient(circle at 1px 1px, rgb(0 0 0 / .07) 1px, transparent 0); background-size: 22px 22px }
  .copy { position: absolute; left: 76px; top: 0; bottom: 0; width: 600px; display: flex; flex-direction: column; justify-content: center }
  .logos { display: flex; align-items: center; gap: 22px } .logos .sn { width: 300px } .logos .bio { width: 112px }
  .rule { width: 1px; height: 64px; background: #d4d4d8 }
  h1 { margin-top: 44px; font-size: 74px; line-height: 1; letter-spacing: -.035em; font-weight: 650 }
  p { margin-top: 18px; font-size: 26px; line-height: 1.4; color: #52525b; max-width: 540px }
  .chips { margin-top: 30px; display: flex; gap: 10px } .chips span { padding: 9px 16px; border-radius: 999px; background: #fff; border: 1px solid rgb(29 60 9 / .12); font-size: 18px; font-weight: 550; color: #2f5a0d }
  .phone { position: absolute; right: 88px; top: 54px; width: 330px; height: 690px; border-radius: 52px; background: #18181b; padding: 11px;
    box-shadow: inset 0 0 0 1.5px #52525b, 0 50px 90px -30px rgb(26 46 5 / .55) }
  .phone .glass { width: 100%; height: 100%; border-radius: 42px; overflow: hidden; background: #f3f8ec }
  .phone img { width: 100%; display: block }
</style></head><body><div class="dots"></div>
  <div class="copy">
    <div class="logos"><img class="sn" src="${logo}"><span class="rule"></span><img class="bio" src="${bio}"></div>
    <h1>Member App</h1>
    <p>The member portal, rebuilt for the phone. Team, commission, repurchase and invoices.</p>
    <div class="chips"><span>English</span><span>हिंदी</span><span>मराठी</span><span>తెలుగు</span><span>தமிழ்</span></div>
  </div>
  <div class="phone"><div class="glass"><img src="${screen}"></div></div>
</body></html>`, { waitUntil: 'networkidle' })
await page.waitForTimeout(400)
await page.screenshot({ path: 'public/og.png' })
await browser.close()
console.log('wrote public/og.png')
