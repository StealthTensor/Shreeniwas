import { Capacitor } from '@capacitor/core'
import { router } from '@/app/router'

const ROOTS = new Set(['/app/home', '/welcome', '/login'])

/** True when an overlay (sheet, drawer, dialog) is open: Android back should close it first. */
function closeOverlay(): boolean {
  if (!document.querySelector('[role="dialog"]')) return false
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
  return true
}

/** Android hardware back: close overlay → go back in app history → Dashboard → leave the app. */
export async function setupNative(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return
  const { App } = await import('@capacitor/app')
  await App.addListener('backButton', () => {
    if (closeOverlay()) return
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0
    const path = router.state.location.pathname
    if (idx > 0) {
      void router.navigate(-1)
      return
    }
    if (path.startsWith('/app/') && !ROOTS.has(path)) {
      void router.navigate('/app/home', { replace: true })
      return
    }
    void App.exitApp()
  })
}
