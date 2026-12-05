import { BadgeCheck, Info, ShieldCheck } from 'lucide-react'
import { motion } from 'motion/react'
import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Page } from '@/components/layout/page'
import { PageHeader } from '@/components/layout/page-header'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { EmptyState } from '@/components/ui/empty-state'
import { IconTile } from '@/components/ui/icon-tile'
import { ListGroup, ListRow } from '@/components/ui/list-row'
import { Ring } from '@/components/ui/progress'
import { Eyebrow } from '@/components/ui/section'
import { RowsSkeleton, Skeleton } from '@/components/ui/skeleton'
import { useLocaleFormat } from '@/hooks/use-locale'
import { cn } from '@/lib/cn'
import { enter } from '@/lib/motion'
import { useMember } from '@/services/queries'
import type { KycDocument } from '@/types/domain'
import { KycDocSheet } from './components/kyc-doc-sheet'
import { LoadError } from '@/components/ui/load-error'
import { DOC_ICON, KYC_TONE } from './meta'

type Kind = KycDocument['kind']
type Overrides = Partial<Record<Kind, Pick<KycDocument, 'status' | 'updatedAt'>>>

type Overall = 'complete' | 'review' | 'action'

function overallOf(docs: readonly KycDocument[]): Overall {
  if (docs.every((d) => d.status === 'verified')) return 'complete'
  if (docs.some((d) => d.status === 'rejected' || d.status === 'not_submitted')) return 'action'
  return 'review'
}

function Hero({ docs }: { docs: readonly KycDocument[] }) {
  const { t } = useTranslation('account')
  const done = docs.filter((d) => d.status === 'verified').length
  const overall = overallOf(docs)
  return (
    <Card pad="lg" className="flex items-center gap-4">
      <Ring
        value={done}
        max={docs.length || 1}
        size={76}
        stroke={6}
        label={t('kyc.progress', { done, total: docs.length })}
        barClassName={cn(overall === 'complete' ? 'stroke-emerald-500 dark:stroke-emerald-400' : 'stroke-amber-500 dark:stroke-amber-400')}
      >
        <span className="text-lg font-semibold tracking-tight tabular-nums">
          {done}
          <span className="text-zinc-400 dark:text-zinc-500">/{docs.length}</span>
        </span>
      </Ring>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">{t('kyc.overall')}</p>
        <p className="indic-relax mt-0.5 text-[17px] leading-tight font-semibold tracking-tight">{t(`kyc.state.${overall}.title`)}</p>
        <p className="indic-relax mt-1 text-[13px] text-zinc-500 tabular-nums dark:text-zinc-400">{t(`kyc.state.${overall}.body`, { done, total: docs.length })}</p>
      </div>
    </Card>
  )
}

function DocRow({ doc, onOpen }: { doc: KycDocument; onOpen: () => void }) {
  const { t } = useTranslation('account')
  const f = useLocaleFormat()
  const Icon = DOC_ICON[doc.kind]
  // Keep the row to one scannable fact: the masked number, else when it was last updated. Full detail lives in the sheet.
  const subtitle = doc.maskedNumber ?? (doc.updatedAt ? t('kyc.updated', { date: f.date(doc.updatedAt, { day: 'numeric', month: 'short', year: 'numeric' }) }) : t('kyc.notUploaded'))
  return (
    <ListRow
      onClick={onOpen}
      chevron
      leading={<IconTile icon={<Icon />} tone={doc.status === 'verified' ? 'neutral' : KYC_TONE[doc.status]} />}
      title={t(`kyc.docs.${doc.kind}.title`)}
      subtitle={<span className="tabular-nums">{subtitle}</span>}
      trailing={
        <Badge tone={KYC_TONE[doc.status]} size="sm" dot>
          {t(`common:kycStatus.${doc.status}`)}
        </Badge>
      }
    />
  )
}

export function KycPage() {
  const { t } = useTranslation('account')
  const { data: member, isPending, isError, refetch } = useMember()
  const [overrides, setOverrides] = useState<Overrides>({})
  const [active, setActive] = useState<Kind | null>(null)
  const [open, setOpen] = useState(false)
  const [session, setSession] = useState(0)

  const docs: KycDocument[] = (member?.kycDocuments ?? []).map((d) => ({ ...d, ...overrides[d.kind] }))
  const activeDoc = docs.find((d) => d.kind === active) ?? null

  const openDoc = (kind: Kind) => {
    setActive(kind)
    setSession((s) => s + 1)
    setOpen(true)
  }

  const markSubmitted = useCallback((kind: Kind) => {
    setOverrides((prev) => ({ ...prev, [kind]: { status: 'pending', updatedAt: new Date().toISOString() } }))
  }, [])

  return (
    <Page>
      <PageHeader title={t('kyc.title')} backTo="/app/account" large />
      <div className="space-y-6 px-4 pt-2">
        {isPending && (
          <>
            <Skeleton className="h-[116px] rounded-3xl" />
            <RowsSkeleton rows={4} />
          </>
        )}
        {isError && <LoadError onRetry={() => refetch()} />}
        {member && docs.length === 0 && (
          <Card>
            <EmptyState icon={<BadgeCheck />} title={t('kyc.empty')} />
          </Card>
        )}
        {member && docs.length > 0 && (
          <>
            <motion.div {...enter(0)} className="space-y-3">
              <Hero docs={docs} />
              <p className="indic-relax flex items-start gap-2 px-1 text-[13px] text-zinc-600 dark:text-zinc-400">
                <Info className="mt-0.5 size-4 shrink-0 text-sky-500" strokeWidth={1.75} />
                {t('kyc.why')}
              </p>
            </motion.div>

            <motion.section {...enter(1)} className="space-y-2">
              <Eyebrow>{t('kyc.documents')}</Eyebrow>
              <ListGroup>
                {docs.map((d) => (
                  <DocRow key={d.kind} doc={d} onOpen={() => openDoc(d.kind)} />
                ))}
              </ListGroup>
            </motion.section>

            <motion.p {...enter(2)} className="indic-relax flex items-start gap-2 px-1 text-[13px] text-zinc-500 dark:text-zinc-400">
              <ShieldCheck className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} />
              {t('kyc.privacy')}
            </motion.p>
          </>
        )}
      </div>
      <KycDocSheet doc={activeDoc} open={open} session={session} onOpenChange={setOpen} onSubmitted={markSubmitted} />
    </Page>
  )
}
