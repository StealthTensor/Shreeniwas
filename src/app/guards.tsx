import { Navigate, Outlet, useLocation } from 'react-router'
import { TabBar, TAB_ROOTS } from '@/components/layout/tab-bar'
import { usePrefs } from '@/state/prefs'
import { useSession } from '@/state/session'

/** `/` → wherever this visitor belongs. */
export function EntryRedirect() {
  const onboarded = usePrefs((s) => s.onboarded)
  const memberId = useSession((s) => s.memberId)
  if (memberId) return <Navigate to="/app/home" replace />
  return <Navigate to={onboarded ? '/login' : '/welcome'} replace />
}

export function GuestOnly() {
  const memberId = useSession((s) => s.memberId)
  return memberId ? <Navigate to="/app/home" replace /> : <Outlet />
}

/** Signed-in shell. Tab bar shows on the five tab roots only; pushed pages get full focus. */
export function AppLayout() {
  const memberId = useSession((s) => s.memberId)
  const onboarded = usePrefs((s) => s.onboarded)
  const { pathname } = useLocation()
  if (!memberId) return <Navigate to={onboarded ? '/login' : '/welcome'} replace />
  const showTabs = TAB_ROOTS.includes(pathname.replace(/\/$/, ''))
  return (
    <>
      <Outlet />
      {showTabs && <TabBar />}
    </>
  )
}
