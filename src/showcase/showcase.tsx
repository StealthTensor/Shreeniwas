import { BatteryFull, Languages, Play, ReceiptText, RotateCcw, ShoppingBag, Signal, Users, Wifi } from 'lucide-react'
import { useEffect, useRef, useState, type RefObject } from 'react'
import { BioMileagerLogo, BrandLogo } from '@/components/brand/logo'
import { SPLASH_SEEN_KEY } from '@/components/layout/splash-key'
import { LANGUAGES, isLanguageCode, type LanguageCode } from '@/i18n/languages'
import { cn } from '@/lib/cn'
import { post, readAppState, type ShowcaseCommand } from './protocol'

/** Phone geometry in CSS px: a 390-wide screen (a common Android width) between status and gesture bars. */
const BEZEL = 12
const STATUS_H = 30
const GESTURE_H = 18
const SCREEN_W = 390
const VIEW_H = 796
const DEVICE_W = SCREEN_W + BEZEL * 2
const DEVICE_H = STATUS_H + VIEW_H + GESTURE_H + BEZEL * 2
const PAGE_GUTTER = 56

const FEATURES = [
  { icon: Users, text: 'Team tree, Sign Up and downline counts' },
  { icon: ReceiptText, text: 'Commission ledger, TDS and payout statements' },
  { icon: ShoppingBag, text: 'Bio-Mileager repurchase, orders and invoices' },
  { icon: Languages, text: LANGUAGES.map((l) => l.native).join(' · ') },
] as const

function savedLanguage(): LanguageCode {
  try {
    const raw = localStorage.getItem('sw-prefs')
    const lng: unknown = raw ? (JSON.parse(raw) as { state?: { language?: unknown } }).state?.language : undefined
    return isLanguageCode(lng) ? lng : 'en'
  } catch {
    return 'en'
  }
}

function fitScale(): number {
  return Math.min(1, Math.round(((window.innerHeight - PAGE_GUTTER) / DEVICE_H) * 1000) / 1000)
}

function useFitScale(): number {
  const [scale, setScale] = useState(fitScale)
  useEffect(() => {
    const onResize = () => setScale(fitScale())
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  return scale
}

/**
 * Laptop / tablet view of the demo: the real app runs in an iframe inside a phone, so sheets,
 * toasts, fixed bars and the back stack behave exactly as on a handset. The side panel drives it.
 */
export function Showcase() {
  const frameRef = useRef<HTMLIFrameElement>(null)
  const [src] = useState(() => `${window.location.pathname}${window.location.search}`)
  const [language, setLanguage] = useState<LanguageCode>(savedLanguage)
  const scale = useFitScale()

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const state = readAppState(event, frameRef.current?.contentWindow ?? null)
      if (!state) return
      setLanguage(state.language)
      if (state.path !== `${window.location.pathname}${window.location.search}`) window.history.replaceState(null, '', state.path)
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  const send = (command: ShowcaseCommand) => {
    const target = frameRef.current?.contentWindow
    if (target) post(target, command)
  }

  const replayIntro = () => {
    try {
      sessionStorage.removeItem(SPLASH_SEEN_KEY)
    } catch {
      // Storage blocked: the reload still shows the app, just without the intro.
    }
    frameRef.current?.contentWindow?.location.reload()
  }

  return (
    <div className="dot-grid relative flex min-h-dvh items-center justify-center gap-[clamp(48px,7vw,112px)] overflow-hidden bg-canvas px-10 py-7">
      <div aria-hidden className="pointer-events-none absolute -top-56 -left-48 size-[720px] rounded-full bg-[radial-gradient(closest-side,rgb(140_200_70/0.2),transparent)]" />
      <div aria-hidden className="pointer-events-none absolute -right-40 -bottom-64 size-[680px] rounded-full bg-[radial-gradient(closest-side,rgb(247_148_29/0.12),transparent)]" />

      <aside className="relative w-[360px] shrink-0">
        <div className="flex items-center gap-5">
          <BrandLogo className="w-[212px]" />
          <span aria-hidden className="h-12 w-px bg-zinc-300" />
          <BioMileagerLogo className="w-[84px]" />
        </div>

        <h1 className="mt-10 text-[44px] leading-[1.04] font-semibold tracking-tight text-zinc-900">Member App</h1>
        <p className="mt-3 text-[16.5px] leading-relaxed text-pretty text-zinc-600">
          The Shreeniwas member portal, rebuilt for the phone. Same names and reports, one tap away.
        </p>

        <ul className="mt-7 space-y-3">
          {FEATURES.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3 text-[14.5px] text-zinc-700">
              <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-white text-forest-700 ring-1 ring-forest-900/10">
                <Icon className="size-4" strokeWidth={1.9} />
              </span>
              {text}
            </li>
          ))}
        </ul>

        <div className="mt-9">
          <p className="text-[11px] font-semibold tracking-[0.14em] text-zinc-500 uppercase">App language</p>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {LANGUAGES.map((l) => (
              <button
                key={l.code}
                type="button"
                aria-pressed={l.code === language}
                onClick={() => send({ type: 'language', language: l.code })}
                className={cn(
                  'h-9 rounded-full px-3.5 text-[13px] font-medium transition-colors duration-150 focus-visible:ring-4 focus-visible:ring-forest-700/20 focus-visible:outline-none',
                  l.code === language ? 'bg-forest-800 text-white' : 'border border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50',
                )}
              >
                {l.native}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 flex gap-2">
          <PanelButton onClick={replayIntro} icon={<Play className="size-3.5" strokeWidth={2} />}>
            Replay intro
          </PanelButton>
          <PanelButton onClick={() => send({ type: 'reset' })} icon={<RotateCcw className="size-3.5" strokeWidth={2} />}>
            Reset demo data
          </PanelButton>
        </div>

        <p className="mt-8 max-w-[300px] text-[12px] leading-relaxed text-zinc-500">Demo build with sample data. No real member information is used.</p>
      </aside>

      <Phone frameRef={frameRef} src={src} scale={scale} />
    </div>
  )
}

function PanelButton({ onClick, icon, children }: { onClick: () => void; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-9 items-center gap-2 rounded-full border border-zinc-200 bg-white px-3.5 text-[13px] font-medium text-zinc-700 transition-colors duration-150 hover:border-zinc-300 hover:bg-zinc-50 focus-visible:ring-4 focus-visible:ring-forest-700/20 focus-visible:outline-none active:scale-[0.98]"
    >
      {icon}
      {children}
    </button>
  )
}

function Phone({ frameRef, src, scale }: { frameRef: RefObject<HTMLIFrameElement | null>; src: string; scale: number }) {
  return (
    <div className="relative shrink-0" style={{ width: DEVICE_W * scale, height: DEVICE_H * scale }}>
      <div
        className="absolute top-0 left-0 rounded-[56px] bg-zinc-900 shadow-[inset_0_0_0_1.5px_#52525b,0_60px_110px_-36px_rgb(26_46_5/0.5),0_30px_60px_-30px_rgb(0_0_0/0.35)]"
        style={{ width: DEVICE_W, height: DEVICE_H, padding: BEZEL, transform: `scale(${scale})`, transformOrigin: 'top left' }}
      >
        <span aria-hidden className="absolute top-[150px] -right-[3px] h-[46px] w-[4px] rounded-r-sm bg-zinc-700" />
        <span aria-hidden className="absolute top-[218px] -right-[3px] h-[84px] w-[4px] rounded-r-sm bg-zinc-700" />
        <div className="relative flex h-full flex-col overflow-hidden rounded-[44px] bg-canvas">
          <StatusBar />
          <iframe
            ref={frameRef}
            title="Shreeniwas member app"
            src={src}
            allow="clipboard-write; web-share"
            className="block w-full border-0"
            style={{ height: VIEW_H }}
          />
          <div aria-hidden className="flex shrink-0 items-center justify-center bg-white" style={{ height: GESTURE_H }}>
            <span className="h-[4px] w-[112px] rounded-full bg-zinc-900/55" />
          </div>
        </div>
      </div>
    </div>
  )
}

function useClock(): string {
  const format = () =>
    new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true })
      .format(new Date())
      .replace(/\s?[ap]\.?m\.?$/i, '')
  const [time, setTime] = useState(format)
  useEffect(() => {
    const id = window.setInterval(() => setTime(format()), 15_000)
    return () => window.clearInterval(id)
  }, [])
  return time
}

function StatusBar() {
  const time = useClock()
  return (
    <div aria-hidden className="relative flex shrink-0 items-center justify-between px-7 text-[13px] font-semibold text-zinc-900 tabular-nums" style={{ height: STATUS_H }}>
      <span>{time}</span>
      <span className="absolute top-[8px] left-1/2 size-[14px] -translate-x-1/2 rounded-full bg-zinc-950 ring-[3px] ring-zinc-900/10" />
      <span className="flex items-center gap-1">
        <Signal className="size-[14px]" strokeWidth={2.4} />
        <Wifi className="size-[14px]" strokeWidth={2.4} />
        <BatteryFull className="size-[17px]" strokeWidth={2} />
      </span>
    </div>
  )
}
