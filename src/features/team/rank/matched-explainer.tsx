import { motion, useReducedMotion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { Card } from '@/components/ui/card'
import { useLocaleFormat } from '@/hooks/use-locale'
import { cn } from '@/lib/cn'
import { formatNumber } from '@/lib/format'
import { EASE_OUT } from '@/lib/motion'
import type { Dashboard } from '@/types/domain'
import { HATCH } from '../components/balance-bar'

/**
 * Matched PV in one picture: both legs as bars on one scale, a dashed cut at the
 * shorter one. Left of the cut counts; past it on the longer leg waits (carry-forward).
 */
export function MatchedExplainer({ progress }: { progress: Dashboard['rankProgress'] }) {
  const { t } = useTranslation('team')
  const f = useLocaleFormat()
  const reduced = useReducedMotion() ?? false
  const max = Math.max(progress.leftPV, progress.rightPV, 1)
  const cut = (Math.min(progress.leftPV, progress.rightPV) / max) * 100
  const lesser = progress.leftPV <= progress.rightPV ? 'left' : 'right'
  const legs = [
    { side: 'left' as const, value: progress.leftPV },
    { side: 'right' as const, value: progress.rightPV },
  ]
  const steps = [
    t('rank.explain.step1'),
    t('rank.explain.step2', { side: t(`common:side.${lesser}`).toLocaleLowerCase(f.lng), pv: formatNumber(progress.matchedPV) }),
    t('rank.explain.step3'),
  ]

  return (
    <Card pad="lg">
      <h2 className="text-[15px] font-semibold tracking-tight">{t('rank.explain.title')}</h2>

      <div className="relative mt-5 space-y-3" role="img" aria-label={t('rank.explain.chartLabel', { left: formatNumber(progress.leftPV), right: formatNumber(progress.rightPV), matched: formatNumber(progress.matchedPV) })}>
        {legs.map(({ side, value }) => {
          const width = (value / max) * 100
          const solid = value > 0 ? Math.min(100, (cut / width) * 100) : 0
          return (
            <div key={side} className="grid grid-cols-[56px_1fr_auto] items-center gap-3">
              <span className="truncate text-xs text-zinc-500 dark:text-zinc-400">{t(`common:side.${side}`)}</span>
              <div className="h-2.5">
                <motion.div
                  className="flex h-full origin-left overflow-hidden rounded-full"
                  style={{ width: `${width}%` }}
                  initial={{ scaleX: reduced ? 1 : 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: reduced ? 0 : 0.8, ease: EASE_OUT, delay: 0.1 }}
                >
                  <span className="h-full bg-forest-700 dark:bg-zinc-100" style={{ width: `${solid}%` }} />
                  <span className={cn('h-full flex-1', HATCH)} />
                </motion.div>
              </div>
              <span className={cn('w-12 text-right text-[13px] font-medium tabular-nums', side === lesser ? 'text-amber-700 dark:text-amber-400' : 'text-zinc-900 dark:text-zinc-100')}>
                {formatNumber(value)}
              </span>
            </div>
          )
        })}
        <div aria-hidden className="pointer-events-none absolute inset-y-[-6px] right-[60px] left-[68px]">
          <span className="absolute inset-y-0 border-l border-dashed border-amber-500" style={{ left: `${cut}%` }} />
        </div>
      </div>
      <p className="mt-3 text-right text-xs font-medium text-amber-700 tabular-nums dark:text-amber-400">
        {t('rank.explain.matched', { pv: formatNumber(progress.matchedPV) })}
      </p>

      <ol className="mt-4 space-y-3 border-t border-zinc-100 pt-4 dark:border-zinc-900">
        {steps.map((s, i) => (
          <li key={i} className="flex items-start gap-3">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-xs font-semibold tabular-nums text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
              {formatNumber(i + 1)}
            </span>
            <p className="indic-relax pt-0.5 text-[13px] leading-relaxed text-zinc-600 dark:text-zinc-400">{s}</p>
          </li>
        ))}
      </ol>
    </Card>
  )
}
