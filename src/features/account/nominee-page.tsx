import { HeartHandshake, PencilLine } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Page } from '@/components/layout/page'
import { PageHeader } from '@/components/layout/page-header'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ListGroup } from '@/components/ui/list-row'
import { RowsSkeleton, Skeleton } from '@/components/ui/skeleton'
import { useLocaleFormat } from '@/hooks/use-locale'
import { EASE_OUT, enter } from '@/lib/motion'
import { useMember } from '@/services/queries'
import type { Nominee } from '@/types/domain'
import { DetailRow } from './components/detail-row'
import { LoadError } from '@/components/ui/load-error'
import { NomineeForm } from './components/nominee-form'
import { ageFrom } from './meta'

const swap = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.22, ease: EASE_OUT },
} as const

/** Stable tint per name so the nominee's avatar doesn't change between visits. */
function hueOf(name: string): number {
  return [...name].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 360, 7)
}

function NomineeView({ nominee, onEdit }: { nominee: Nominee; onEdit: () => void }) {
  const { t } = useTranslation('account')
  const f = useLocaleFormat()
  return (
    <div className="space-y-3">
      <Card pad="none" className="overflow-hidden">
        <div className="flex items-center gap-3.5 p-4">
          <Avatar name={nominee.name} hue={hueOf(nominee.name)} size="lg" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[17px] leading-tight font-semibold tracking-tight">{nominee.name}</p>
            <p className="mt-1 text-[13px] text-zinc-500 tabular-nums dark:text-zinc-400">
              {t(`relation.${nominee.relation}`)} · {t('nominee.age', { count: ageFrom(nominee.dob) })}
            </p>
          </div>
          <Button variant="secondary" size="sm" onClick={onEdit} leading={<PencilLine className="size-4" strokeWidth={1.75} />}>
            {t('common:actions.edit')}
          </Button>
        </div>
        <ListGroup className="rounded-none border-x-0 border-b-0">
          <DetailRow label={t('nominee.relation')}>{t(`relation.${nominee.relation}`)}</DetailRow>
          <DetailRow label={t('nominee.dob')}>{f.date(nominee.dob, { day: 'numeric', month: 'long', year: 'numeric' })}</DetailRow>
        </ListGroup>
      </Card>
    </div>
  )
}

export function NomineePage() {
  const { t } = useTranslation('account')
  const { data: member, isPending, isError, refetch } = useMember()
  const [editing, setEditing] = useState(false)

  return (
    <Page className={editing ? 'pb-32' : undefined}>
      <PageHeader title={t('nominee.title')} backTo="/app/account" large subtitle={t('nominee.subtitle')} />
      <div className="space-y-5 px-4 pt-2">
        {isPending && (
          <>
            <Skeleton className="h-[88px] rounded-3xl" />
            <RowsSkeleton rows={2} />
          </>
        )}
        {isError && <LoadError onRetry={() => refetch()} />}
        {member && (
          <motion.div {...enter(0)}>
            <AnimatePresence mode="wait" initial={false}>
              {editing ? (
                <motion.div key="edit" {...swap}>
                  <NomineeForm initial={member.nominee} onDone={() => setEditing(false)} />
                </motion.div>
              ) : (
                <motion.div key="view" {...swap}>
                  <NomineeView nominee={member.nominee} onEdit={() => setEditing(true)} />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
        {member && !editing && (
          <motion.p {...enter(1)} className="indic-relax flex items-start gap-2 px-1 text-[13px] text-zinc-500 dark:text-zinc-400">
            <HeartHandshake className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} />
            {t('nominee.why')}
          </motion.p>
        )}
      </div>
    </Page>
  )
}
