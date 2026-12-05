import { Printer } from 'lucide-react'
import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { BottomBar, Page } from '@/components/layout/page'
import { PageHeader } from '@/components/layout/page-header'
import { PrintCopy } from '@/components/layout/print-copy'
import { Button } from '@/components/ui/button'
import { IconButton } from '@/components/ui/icon-button'
import { LoadError } from '@/components/ui/load-error'
import { Skeleton } from '@/components/ui/skeleton'
import { useMemberPhoto } from '@/hooks/use-member-photo'
import { enter } from '@/lib/motion'
import { printPage } from '@/lib/print'
import { useMember } from '@/services/queries'
import { IdCard } from './components/id-card'

/** Portal › ID CARD: the member's identity card with Print (system dialog also saves a PDF). */
export function IdCardPage() {
  const { t } = useTranslation('account')
  const { data: member, isPending, isError, refetch } = useMember()
  const photo = useMemberPhoto()
  const onPrint = () => {
    if (!member) return
    printPage(`ID Card ${member.memberId}`).catch(() => toast.error(t('common:errors.genericTitle')))
  }

  return (
    <Page className={member ? 'pb-32' : undefined}>
      <PageHeader
        title={t('idCard.title')}
        backTo="/app/account"
        trailing={member && <IconButton label={t('idCard.print')} icon={<Printer className="size-5" strokeWidth={1.75} />} onClick={onPrint} />}
      />

      <div className="px-4 pt-3">
        {isPending && <Skeleton className="mx-auto h-[520px] max-w-[320px] rounded-2xl" />}
        {isError && <LoadError onRetry={() => refetch()} />}
        {member && (
          <motion.div {...enter(0)}>
            <IdCard member={member} photo={photo} />
            <p className="indic-relax mx-auto mt-4 max-w-[320px] text-center text-[13px] text-zinc-500 dark:text-zinc-400">{t('idCard.printHint')}</p>
          </motion.div>
        )}
      </div>

      {member && (
        <>
          <PrintCopy page="size: A4; margin: 20mm;">
            <IdCard member={member} photo={photo} className="shadow-none" />
          </PrintCopy>
          <BottomBar>
            <Button variant="brand" size="lg" className="w-full" onClick={onPrint} leading={<Printer className="size-[18px]" strokeWidth={2} />}>
              {t('idCard.print')}
            </Button>
          </BottomBar>
        </>
      )}
    </Page>
  )
}
