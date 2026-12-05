import { Sprout } from 'lucide-react'
import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { ButtonLink } from '@/components/ui/button'
import { formatINR, formatNumber } from '@/lib/format'
import { EASE_OUT, enter, springSnappy } from '@/lib/motion'
import type { Order } from '@/types/domain'

/** Emerald disc springs in, the tick draws itself, one soft ring ripples out. */
function AnimatedCheck() {
  return (
    <div className="relative size-24" aria-hidden>
      <motion.span
        className="absolute inset-0 rounded-full bg-emerald-500/20"
        initial={{ scale: 0.6, opacity: 0.9 }}
        animate={{ scale: 1.7, opacity: 0 }}
        transition={{ duration: 1.1, ease: EASE_OUT, delay: 0.25 }}
      />
      <svg viewBox="0 0 96 96" className="relative size-24">
        <motion.circle cx={48} cy={48} r={44} className="fill-emerald-500 dark:fill-emerald-500" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={springSnappy} style={{ transformOrigin: '48px 48px' }} />
        <motion.path
          d="M30 49.5L42 61.5L66 36"
          fill="none"
          stroke="#fff"
          strokeWidth={6}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.45, ease: EASE_OUT, delay: 0.22 }}
        />
      </svg>
    </div>
  )
}

export function OrderSuccess({ order }: { order: Order }) {
  const { t } = useTranslation('shop')
  return (
    <main className="flex min-h-dvh flex-col px-6 pt-[max(env(safe-area-inset-top),24px)] pb-[max(env(safe-area-inset-bottom),24px)]">
      <div className="flex flex-1 flex-col items-center justify-center text-center" role="status">
        <AnimatedCheck />
        <motion.h1 {...enter(2)} className="mt-7 text-[28px] leading-tight font-semibold tracking-tight">
          {t('success.title')}
        </motion.h1>
        <motion.p {...enter(3)} className="indic-relax mt-2 max-w-[280px] text-[15px] text-zinc-500 dark:text-zinc-400">
          {t('success.body')}
        </motion.p>

        <motion.dl {...enter(4)} className="mt-8 w-full max-w-[320px] divide-y divide-zinc-100 rounded-3xl border border-zinc-200/80 bg-white text-left dark:divide-zinc-900 dark:border-zinc-800/80 dark:bg-zinc-950">
          <div className="flex items-center justify-between px-4 py-3.5">
            <dt className="text-sm text-zinc-500 dark:text-zinc-400">{t('success.orderId')}</dt>
            <dd className="font-mono text-sm font-medium">{order.id}</dd>
          </div>
          <div className="flex items-center justify-between px-4 py-3.5">
            <dt className="text-sm text-zinc-500 dark:text-zinc-400">{t('success.paid')}</dt>
            <dd className="text-sm font-semibold tabular-nums">{formatINR(order.total)}</dd>
          </div>
          <div className="flex items-center justify-between px-4 py-3.5">
            <dt className="text-sm text-zinc-500 dark:text-zinc-400">{t('success.bvLabel')}</dt>
            <dd className="inline-flex items-center gap-1.5 rounded-full bg-forest-50 px-2 py-0.5 text-sm font-semibold text-forest-700 tabular-nums dark:bg-sprout/10 dark:text-sprout">
              <Sprout className="size-3.5" strokeWidth={2} />+{t('units.bv', { value: formatNumber(order.bv) })}
            </dd>
          </div>
        </motion.dl>
      </div>

      <motion.div {...enter(5)} className="space-y-2.5">
        <ButtonLink to={`/app/orders/${order.id}`} replace variant="brand" size="lg" block>
          {t('success.track')}
        </ButtonLink>
        <ButtonLink to="/app/shop" replace variant="secondary" size="lg" block>
          {t('success.continue')}
        </ButtonLink>
      </motion.div>
    </main>
  )
}
