import { BadgeCheck, Globe2 } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { BioMileagerLogo, BrandLogo } from '@/components/brand/logo'
import { EASE_OUT } from '@/lib/motion'
import { SPLASH_SEEN_KEY } from './splash-key'
const LOGOS = ['/brand/logo.png', '/brand/bio-mileager.png']
const HOLD_MS = 2400
const HOLD_REDUCED_MS = 1200
/** Never hold the app hostage to a slow image: start the intro after this long regardless. */
const MAX_WAIT_MS = 800

/** Automation (screenshots, sweeps) skips the intro unless the URL asks for it with ?splash. */
function shouldShow(): boolean {
  try {
    if (new URLSearchParams(window.location.search).has('splash')) return true
    if (navigator.webdriver) return false
    return sessionStorage.getItem(SPLASH_SEEN_KEY) === null
  } catch {
    return false
  }
}

function preload(srcs: readonly string[]): Promise<void> {
  const decoded = Promise.all(
    srcs.map((src) => {
      const img = new Image()
      img.src = src
      return img.decode().catch(() => undefined)
    }),
  ).then(() => undefined)
  return Promise.race([decoded, new Promise<void>((resolve) => window.setTimeout(resolve, MAX_WAIT_MS))])
}

/**
 * Launch intro: the company logo wipes in, then Bio-Mileager, then the two claims the brand
 * leads with on its packaging and website. Tap or Esc skips; it fades out into the app.
 */
export function LaunchSplash() {
  const reduced = useReducedMotion()
  const [open, setOpen] = useState(shouldShow)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!open) return
    try {
      sessionStorage.setItem(SPLASH_SEEN_KEY, '1')
    } catch {
      // Private mode without storage: the intro simply plays again next time.
    }
    let cancelled = false
    let timer: number | undefined
    void preload(LOGOS).then(() => {
      if (cancelled) return
      setReady(true)
      timer = window.setTimeout(() => setOpen(false), reduced ? HOLD_REDUCED_MS : HOLD_MS)
    })
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
      window.removeEventListener('keydown', onKey)
    }
  }, [open, reduced])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="splash"
          role="presentation"
          aria-hidden
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center overflow-hidden bg-[radial-gradient(130%_85%_at_50%_40%,#ffffff_0%,#ffffff_42%,var(--color-canvas)_100%)]"
          exit={{ opacity: 0, transition: { duration: 0.45, ease: EASE_OUT } }}
        >
          {ready && <SplashContent />}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function SplashContent() {
  const { t } = useTranslation('common')
  const claims = [
    { icon: Globe2, label: t('splash.patented') },
    { icon: BadgeCheck, label: t('splash.arai') },
  ]
  return (
    <>
      <motion.div className="flex w-full flex-col items-center px-10" exit={{ scale: 1.04, transition: { duration: 0.45, ease: EASE_OUT } }}>
        <div className="relative">
          <motion.span
            aria-hidden
            className="absolute -inset-x-12 -inset-y-10 rounded-full bg-[radial-gradient(closest-side,rgb(140_200_70/0.26),transparent)]"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, ease: EASE_OUT }}
          />
          <motion.div
            className="relative"
            initial={{ clipPath: 'inset(0 100% 0 0)', opacity: 0, y: 6 }}
            animate={{ clipPath: 'inset(0 0% 0 0)', opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE_OUT, delay: 0.1 }}
          >
            <BrandLogo className="w-[264px]" />
          </motion.div>
        </div>

        <motion.span
          aria-hidden
          className="my-7 h-px w-44 bg-gradient-to-r from-transparent via-forest-700/40 to-transparent"
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 0.5, ease: EASE_OUT, delay: 0.75 }}
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.86, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.9 }}
        >
          <BioMileagerLogo className="w-[150px]" />
        </motion.div>

        <div className="mt-8 flex flex-wrap justify-center gap-2">
          {claims.map(({ icon: Icon, label }, i) => (
            <motion.span
              key={label}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-forest-700/15 bg-white/80 px-3 text-[12.5px] font-medium text-forest-800"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EASE_OUT, delay: 1.25 + i * 0.1 }}
            >
              <Icon className="size-3.5" strokeWidth={2} />
              {label}
            </motion.span>
          ))}
        </div>
      </motion.div>

      <motion.p
        className="absolute bottom-[max(env(safe-area-inset-bottom),24px)] text-[11px] font-semibold tracking-[0.24em] text-zinc-400 uppercase"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 1.4 }}
      >
        {t('splash.app')}
      </motion.p>
    </>
  )
}
