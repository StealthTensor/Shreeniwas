import { ArrowRight, ArrowUpCircle, Check } from 'lucide-react'
import { motion } from 'motion/react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Page } from '@/components/layout/page'
import { PageHeader } from '@/components/layout/page-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { SectionHeader } from '@/components/ui/section'
import { Skeleton } from '@/components/ui/skeleton'
import { JOIN_PACKAGES } from '@/data/catalog'
import { useLocaleFormat } from '@/hooks/use-locale'
import { cn } from '@/lib/cn'
import { formatINR } from '@/lib/format'
import { tick } from '@/lib/haptics'
import { enter } from '@/lib/motion'
import { useMember } from '@/services/queries'

type PackageId = (typeof JOIN_PACKAGES)[number]['id']

interface UpgradeRequest {
  id: string
  from: PackageId
  to: PackageId
  at: string
  status: 'pending' | 'approved'
}

/** Portal › Upgrade Details: current package, raise an upgrade request, request history. */
export function UpgradePage() {
  const { t } = useTranslation('account')
  const f = useLocaleFormat()
  const { data: member } = useMember()
  const [history, setHistory] = useState<readonly UpgradeRequest[]>([])
  const [selected, setSelected] = useState<PackageId | null>(null)

  if (!member) {
    return (
      <Page>
        <PageHeader title={t('upgrade.title')} />
        <div className="space-y-4 px-4 pt-2">
          <Skeleton className="h-28 rounded-3xl" />
          <Skeleton className="h-64 rounded-3xl" />
        </div>
      </Page>
    )
  }

  const current = JOIN_PACKAGES.find((p) => p.id === member.package.name) ?? JOIN_PACKAGES[0]
  const pending = history.find((h) => h.status === 'pending')
  const base = pending ? JOIN_PACKAGES.find((p) => p.id === pending.to)! : current
  const options = JOIN_PACKAGES.filter((p) => p.amount > base.amount)
  const choice = options.find((p) => p.id === selected) ?? null

  const raise = () => {
    if (!choice) return
    tick()
    setHistory((h) => [{ id: `up_${h.length + 1}`, from: base.id, to: choice.id, at: new Date().toISOString(), status: 'pending' }, ...h])
    setSelected(null)
    toast.success(t('upgrade.submitted'))
  }

  return (
    <Page>
      <PageHeader title={t('upgrade.title')} />
      <div className="space-y-6 px-4 pt-2">
        <motion.div {...enter(0)}>
          <Card className="flex items-center gap-4">
            <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-forest-50 text-forest-700">
              <ArrowUpCircle className="size-6" strokeWidth={1.75} />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-medium text-zinc-500">{t('upgrade.current')}</p>
              <p className="mt-0.5 text-[17px] leading-tight font-semibold tracking-tight">{t(`package.${current.id}`)}</p>
              <p className="mt-0.5 text-sm text-zinc-500 tabular-nums">{formatINR(current.amount)}</p>
            </div>
          </Card>
        </motion.div>

        <motion.section {...enter(1)} className="space-y-3">
          <SectionHeader title={t('upgrade.raise')} />
          {options.length === 0 ? (
            <Card>
              <p className="indic-relax text-[15px] text-zinc-600">{t('upgrade.top')}</p>
            </Card>
          ) : (
            <div role="radiogroup" aria-label={t('upgrade.raise')} className="space-y-2.5">
              {options.map((p) => {
                const on = selected === p.id
                return (
                  <button
                    key={p.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => setSelected(p.id)}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-2xl border bg-white px-4 py-3.5 text-left transition-colors',
                      on ? 'border-forest-600 ring-1 ring-forest-600' : 'border-zinc-200 hover:border-forest-300',
                    )}
                  >
                    <span
                      className={cn(
                        'inline-flex size-5 shrink-0 items-center justify-center rounded-full border',
                        on ? 'border-forest-700 bg-forest-700 text-white' : 'border-zinc-300',
                      )}
                    >
                      {on && <Check className="size-3.5" strokeWidth={3} />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[15px] font-semibold">{t(`package.${p.id}`)}</span>
                      <span className="block text-[13px] text-zinc-500 tabular-nums">{t('upgrade.pay', { amount: formatINR(p.amount - base.amount) })}</span>
                    </span>
                    <span className="text-[15px] font-semibold tabular-nums">{formatINR(p.amount)}</span>
                  </button>
                )
              })}
              <p className="indic-relax px-1 text-[13px] text-zinc-500">{t('upgrade.note')}</p>
              <Button variant="brand" size="lg" block disabled={!choice} onClick={raise}>
                {t('upgrade.submit')}
              </Button>
            </div>
          )}
        </motion.section>

        <motion.section {...enter(2)} className="space-y-3">
          <SectionHeader title={t('upgrade.history')} />
          {history.length === 0 ? (
            <Card>
              <EmptyState icon={<ArrowUpCircle />} title={t('upgrade.empty')} />
            </Card>
          ) : (
            <Card pad="none" className="divide-y divide-zinc-100">
              {history.map((h) => (
                <div key={h.id} className="px-4 py-3.5">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs text-zinc-500 tabular-nums">{f.date(h.at, { day: '2-digit', month: 'short', year: 'numeric' })}</p>
                    <Badge tone={h.status === 'approved' ? 'positive' : 'warning'} dot size="sm">
                      {t(`upgrade.status.${h.status}`)}
                    </Badge>
                  </div>
                  <p className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[15px] font-medium">
                    <span className="sr-only">{t('upgrade.oldPkg')}:</span>
                    {t(`package.${h.from}`)}
                    <ArrowRight className="size-4 text-zinc-400" strokeWidth={2} />
                    <span className="sr-only">{t('upgrade.newPkg')}:</span>
                    {t(`package.${h.to}`)}
                  </p>
                </div>
              ))}
            </Card>
          )}
        </motion.section>
      </div>
    </Page>
  )
}
