import { useEffect } from 'react'
import { resolveDark, usePrefs } from '@/state/prefs'

/** Keeps <html class="dark"> + browser chrome color in sync with prefs and the OS. */
export function ThemeController() {
  const theme = usePrefs((s) => s.theme)
  useEffect(() => {
    const apply = () => {
      const dark = resolveDark(theme)
      document.documentElement.classList.toggle('dark', dark)
      document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', dark ? '#000000' : '#f3f8ec'))
    }
    apply()
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [theme])
  return null
}
