import { Palmtree, Plane, RotateCcw, UserPlus } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/button'
import { Sheet } from '@/components/ui/sheet'
import { CURRENT_OFFER } from '@/data/catalog'
import { useLocaleFormat } from '@/hooks/use-locale'
import { cn } from '@/lib/cn'
import { useSession } from '@/state/session'

/** Drop the company's own poster here and the popup shows it instead of the drawn header. */
const POSTER = '/offers/goa-tour.jpg'
const JOINING_POSTER = '/offers/joining-package.jpg'

function DrawnHeader() {
  const { t } = useTranslation('home')
  return (
    <div className="relative isolate overflow-hidden rounded-3xl bg-[#0b5f7a] px-5 pt-5 pb-6 text-white">
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(90%_70%_at_85%_10%,rgb(255_214_120/0.55),transparent_60%),linear-gradient(180deg,#0e7fa0_0%,#0b6585_55%,#0a4f68_100%)]"
      />
      <div aria-hidden className="absolute top-5 right-7 -z-10 size-14 rounded-full bg-amber-200/80 shadow-[0_0_40px_10px_rgb(253_230_138/0.45)]" />
      <svg aria-hidden viewBox="0 0 400 60" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 -z-10 h-12 w-full text-white/15">
        <path d="M0 30 Q50 10 100 30 T200 30 T300 30 T400 30 V60 H0Z" fill="currentColor" />
        <path d="M0 42 Q50 24 100 42 T200 42 T300 42 T400 42 V60 H0Z" fill="currentColor" />
      </svg>
      <Palmtree aria-hidden className="absolute -bottom-1 -left-2 -z-10 size-24 text-[#07384a]/70" strokeWidth={1.25} />
      <p className="text-[11px] font-semibold tracking-[0.14em] text-amber-100 uppercase">{t('offer.eyebrow')}</p>
      <p className="mt-2 text-[34px] leading-none font-bold tracking-tight">{t('offer.name')}</p>
      <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-white/85">
        <Plane className="size-4" strokeWidth={1.75} />
        {t('offer.duration')}
      </p>
    </div>
  )
}

function LegBar({ label, value, target }: { label: string; value: number; target: number }) {
  const pct = Math.min(100, (value / target) * 100)
  return (
    <div>
      <div className="flex items-baseline justify-between text-[13px]">
        <span className="text-zinc-600">{label}</span>
        <span className="font-semibold tabular-nums">
          {value} / {target} PV
        </span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-zinc-100">
        <div className="h-full rounded-full bg-forest-600" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

function GoaSlide() {
  const { t } = useTranslation('home')
  const f = useLocaleFormat()
  const [posterOk, setPosterOk] = useState(true)
  const { left, right } = CURRENT_OFFER.progress
  const matched = Math.min(left, right)
  const next = CURRENT_OFFER.tiers.find((tier) => matched < tier.pv)
  const date = (iso: string) => f.date(iso, { day: 'numeric', month: 'short', year: 'numeric' })

  // The poster already carries the tiers, period and travel note; without it, draw them.
  return (
    <>
      {posterOk ? (
        <img src={POSTER} alt={t('offer.name')} width={900} height={1125} onError={() => setPosterOk(false)} className="h-auto w-full rounded-3xl" />
      ) : (
        <>
          <DrawnHeader />
          <ul className="mt-4 grid grid-cols-3 gap-2">
            {CURRENT_OFFER.tiers.map((tier) => (
              <li
                key={tier.key}
                className={cn(
                  'rounded-2xl border px-2 py-3 text-center',
                  tier.key === 'gold' ? 'border-amber-200 bg-amber-50' : tier.key === 'silver' ? 'border-zinc-200 bg-zinc-50' : 'border-forest-200 bg-forest-50',
                )}
              >
                <p className="text-xs font-semibold text-zinc-600">{t(`offer.tier.${tier.key}`)}</p>
                <p className="mt-1 text-[20px] leading-none font-bold tabular-nums">{tier.pv}</p>
                <p className="mt-1 text-[11px] leading-tight text-zinc-500">{t('offer.bothLegs')}</p>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-center text-[13px] font-medium text-zinc-700 tabular-nums">
            {t('offer.period', { from: date(CURRENT_OFFER.from), to: date(CURRENT_OFFER.to) })}
          </p>
        </>
      )}

      <div className="mt-4 space-y-3 rounded-2xl border border-zinc-200 p-4">
        <p className="text-sm font-semibold">{t('offer.you')}</p>
        <LegBar label={t('common:side.left')} value={left} target={next?.pv ?? 90} />
        <LegBar label={t('common:side.right')} value={right} target={next?.pv ?? 90} />
        {next && <p className="text-[13px] font-medium text-forest-800">{t('offer.toNext', { pv: next.pv - matched, tier: t(`offer.tier.${next.key}`) })}</p>}
      </div>

      {!posterOk && <p className="indic-relax mt-3 text-center text-xs text-zinc-500">{t('offer.travel')}</p>}
    </>
  )
}

/** Second ad: the company's Joining Package poster, with the two things it sells. */
function JoiningSlide({ onGo }: { onGo: (to: string) => void }) {
  const { t } = useTranslation('home')
  return (
    <>
      <img src={JOINING_POSTER} alt={t('ads.joining.alt')} width={1066} height={1600} className="h-auto w-full rounded-3xl" />
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <Button variant="secondary" onClick={() => onGo('/app/team/join')} leading={<UserPlus className="size-4" strokeWidth={2} />}>
          {t('quick.join')}
        </Button>
        <Button variant="secondary" onClick={() => onGo('/app/shop')} leading={<RotateCcw className="size-4" strokeWidth={2} />}>
          {t('quick.shop')}
        </Button>
      </div>
    </>
  )
}

const SLIDES = 2

/** The portal greets members with offer popups after login; the app shows the same two, once per sign-in. */
export function OfferPopup() {
  const { t } = useTranslation('home')
  const navigate = useNavigate()
  const open = useSession((s) => s.offerPending)
  const dismiss = useSession((s) => s.dismissOffer)
  const [index, setIndex] = useState(0)
  const last = index === SLIDES - 1

  const close = () => {
    dismiss()
    setIndex(0)
  }
  const go = (to: string) => {
    close()
    navigate(to)
  }

  return (
    <Sheet
      open={open}
      onOpenChange={(o) => !o && close()}
      title={t('ads.label')}
      hideTitle
      footer={
        <div className="flex items-center gap-3">
          <div role="tablist" aria-label={t('ads.label')} className="flex gap-1.5">
            {Array.from({ length: SLIDES }, (_, i) => (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={t('ads.slide', { n: i + 1, total: SLIDES })}
                onClick={() => setIndex(i)}
                className={cn('h-2 rounded-full transition-all', i === index ? 'w-6 bg-forest-700' : 'w-2 bg-zinc-300')}
              />
            ))}
          </div>
          <Button variant="brand" size="lg" className="flex-1" onClick={last ? close : () => setIndex(index + 1)}>
            {last ? t('offer.cta') : t('ads.next')}
          </Button>
        </div>
      }
    >
      <div key={index}>
        {index === 0 ? <GoaSlide /> : <JoiningSlide onGo={go} />}
      </div>
    </Sheet>
  )
}
