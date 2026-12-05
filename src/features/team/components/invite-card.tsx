import { Copy, Link2, Share2, UserPlus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button, ButtonLink } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { IconButton } from '@/components/ui/icon-button'
import { useSession } from '@/state/session'
import { referralUrl, useShareActions } from '../lib/share'

/** Grow the team: register someone directly, or hand out the joining link. */
export function InviteCard() {
  const { t } = useTranslation('team')
  const memberId = useSession((s) => s.memberId) ?? ''
  const url = referralUrl(memberId)
  // Truncate the domain, never the member ID — the ID is what the recipient needs.
  const host = url.replace(/^https:\/\//, '').replace(memberId, '')
  const { copy, share } = useShareActions()

  return (
    <Card pad="lg">
      <h2 className="text-[15px] font-semibold tracking-tight">{t('invite.title')}</h2>
      <p className="indic-relax mt-1 text-[13px] text-zinc-500 dark:text-zinc-400">{t('invite.body')}</p>

      <div className="mt-4 flex items-center gap-2 rounded-2xl border border-dashed border-zinc-300 py-1 pr-1 pl-3.5 dark:border-zinc-700">
        <Link2 className="size-4 shrink-0 text-zinc-400" strokeWidth={1.75} />
        <span className="flex min-w-0 flex-1 font-mono text-[13px]" title={url}>
          <span className="truncate text-zinc-500 dark:text-zinc-400">{host}</span>
          <span className="shrink-0 font-medium text-zinc-900 dark:text-zinc-100">{memberId}</span>
        </span>
        <IconButton
          label={t('invite.copy')}
          icon={<Copy className="size-4" strokeWidth={1.75} />}
          onClick={() => void copy(url, t('invite.copied'))}
        />
      </div>
      <p className="mt-2 px-1 text-[11px] text-zinc-400 dark:text-zinc-500">{t('invite.demoNote')}</p>

      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <ButtonLink to="/app/team/join" variant="primary" leading={<UserPlus className="size-[18px]" strokeWidth={1.75} />}>
          {t('invite.add')}
        </ButtonLink>
        <Button
          variant="secondary"
          leading={<Share2 className="size-[18px]" strokeWidth={1.75} />}
          onClick={() => void share({ title: t('invite.shareTitle'), text: t('invite.shareText', { id: memberId }), url }, url)}
        >
          {t('invite.shareShort')}
        </Button>
      </div>
    </Card>
  )
}
