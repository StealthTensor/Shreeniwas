import { chromium } from 'playwright-core'
const b = await chromium.launch({ executablePath: `${process.env.HOME}/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome` })
const p = await b.newPage({ viewport: { width: 1320, height: 760 } })
const errs = []; p.on('pageerror', (e) => errs.push(String(e)))
const pick = process.argv.slice(3).map(Number)
for (const n of pick.length ? pick : [1, 4, 5]) {
  await p.goto(`file://${process.cwd()}/pitch/index.html#${n}`); await p.reload(); await p.waitForTimeout(400)
  await p.screenshot({ path: `${process.argv[2]}/pitch-${n}.png` })
}
console.log('errors:', errs.length); await b.close()
