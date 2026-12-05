import { Share2, UserPlus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { IconButton, IconLink } from '@/components/ui/icon-button'
import { Skeleton } from '@/components/ui/skeleton'
import { formatNumber } from '@/lib/format'
import { useSession } from '@/state/session'
import type { TeamSummary } from '@/types/domain'
import { referralUrl, useShareActions } from '../lib/share'

/** Tab-root header: large title, live member count, and the two growth actions. */
export function TeamHeader({ summary }: { summary?: TeamSummary }) {
  const { t } = useTranslation('team')
  const memberId = useSession((s) => s.memberId) ?? ''
  const { share } = useShareActions()
  const url = referralUrl(memberId)

  return (
    <header className="flex items-end gap-2 px-5 pt-[max(env(safe-area-inset-top),18px)] pb-4">
      <div className="min-w-0 flex-1">
        <h1 className="text-[30px] leading-tight font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">{t('team.title')}</h1>
        {summary ? (
          <p className="indic-relax mt-0.5 truncate text-[15px] text-zinc-500 tabular-nums dark:text-zinc-400">
            {t('team.subtitle', {
              count: summary.total,
              value: formatNumber(summary.total),
              paid: formatNumber(summary.left.confirmed + summary.right.confirmed),
            })}
          </p>
        ) : (
          <Skeleton className="mt-2 h-4 w-40" />
        )}
      </div>
      <IconButton
        label={t('invite.share')}
        variant="outline"
        icon={<Share2 className="size-[18px]" strokeWidth={1.75} />}
        onClick={() => void share({ title: t('invite.shareTitle'), text: t('invite.shareText', { id: memberId }), url }, url)}
      />
      <IconLink to="/app/team/join" label={t('join.title')} variant="outline" icon={<UserPlus className="size-[18px]" strokeWidth={1.75} />} />
    </header>
  )
}
