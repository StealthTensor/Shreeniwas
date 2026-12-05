import { Outlet, ScrollRestoration } from 'react-router'
import { Toaster } from 'sonner'
import { AppFrame } from '@/components/layout/app-frame'
import { LaunchSplash } from '@/components/layout/launch-splash'
import { ThemeController } from '@/components/layout/theme-controller'
import { FrameBridge } from '@/showcase/frame-bridge'
import { resolveDark, usePrefs } from '@/state/prefs'

export function RootLayout() {
  const theme = usePrefs((s) => s.theme)
  return (
    <>
      <ThemeController />
      <ScrollRestoration />
      <FrameBridge />
      <AppFrame>
        <Outlet />
      </AppFrame>
      <LaunchSplash />
      <Toaster
        position="top-center"
        theme={resolveDark(theme) ? 'dark' : 'light'}
        offset={16}
        toastOptions={{
          classNames: {
            toast:
              'rounded-2xl! border! border-zinc-200! bg-white! text-zinc-900! shadow-[0_12px_32px_-8px_rgb(0_0_0/0.18)]! dark:border-zinc-800! dark:bg-zinc-950! dark:text-zinc-100!',
            description: 'text-zinc-500! dark:text-zinc-400!',
          },
        }}
      />
    </>
  )
}
