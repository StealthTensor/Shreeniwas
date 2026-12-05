import type { ReactNode } from 'react'

/**
 * Phone: full-bleed app. Laptops get the desktop showcase (src/showcase) instead; anything in
 * between (a tablet in portrait) gets the same app in a centered 430px column on a dot grid.
 */
export function AppFrame({ children }: { children: ReactNode }) {
  return (
    <div className="dot-grid min-h-dvh">
      <div className="relative mx-auto min-h-dvh w-full max-w-[430px] bg-canvas sm:shadow-[0_0_0_1px_rgb(0_0_0/0.05),0_30px_80px_-20px_rgb(0_0_0/0.18)]">{children}</div>
    </div>
  )
}
