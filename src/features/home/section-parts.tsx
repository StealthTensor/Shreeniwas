import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Segmented } from '@/components/ui/segmented'
import { PERIODS, type Period } from './lib/sections'

/** Portal Dashboard tabs: Today / Week / Month / Year / All Time. */
export function PeriodTabs({ value, onChange, label }: { value: Period; onChange: (p: Period) => void; label: string }) {
  const { t } = useTranslation('home')
  return <Segmented block label={label} value={value} onChange={onChange} options={PERIODS.map((p) => ({ value: p, label: t(`sections.periods.${p}`) }))} />
}

/** Card title, the window it covers, and an optional link out. */
export function SectionTitle({ id, title, period, trailing }: { id: string; title: string; period: Period; trailing?: ReactNode }) {
  const { t } = useTranslation('home')
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h2 id={id} className="text-[15px] font-semibold tracking-tight text-zinc-900">
          {title}
        </h2>
        <p className="mt-0.5 text-xs text-zinc-500">{t(`sections.window.${period}`)}</p>
      </div>
      {trailing}
    </div>
  )
}

export function SectionEmpty({ children, height }: { children: ReactNode; height: number }) {
  return (
    <p className="indic-relax flex items-center justify-center rounded-2xl bg-zinc-50 px-4 text-center text-[13px] text-zinc-500" style={{ height }}>
      {children}
    </p>
  )
}
