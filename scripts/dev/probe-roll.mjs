import { chromium } from 'playwright-core'
const b = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome' })
const c = await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
await c.addInitScript(() => { localStorage.setItem('sw-prefs', JSON.stringify({ state: { language: 'en', theme: 'light', onboarded: true }, version: 1 })); localStorage.setItem('sw-session', JSON.stringify({ state: { memberId: 'SI8041203' }, version: 1 })) })
const p = await c.newPage()
await p.goto('http://localhost:5173/app/home', { waitUntil: 'networkidle' }); await p.waitForTimeout(1200)
console.log(await p.evaluate(() => {
  const sec = document.querySelector('section[aria-label]')
  const roll = sec.querySelector('.tabular-nums')
  const sr = roll.querySelector('.sr-only')?.textContent
  const cols = [...roll.children].filter(e => e.classList.contains('overflow-hidden')).map(col => {
    const inner = col.firstElementChild
    const cr = col.getBoundingClientRect(), ir = inner.getBoundingClientRect()
    const kids = [...inner.children].map(k => Math.round(k.getBoundingClientRect().height))
    return { colH: Math.round(cr.height), innerH: Math.round(ir.height), offset: Math.round(ir.top - cr.top), transform: getComputedStyle(inner).transform, kid0: kids[0], fs: getComputedStyle(col).fontSize }
  })
  return JSON.stringify({ sr, cols }, null, 0)
}))
await b.close()
