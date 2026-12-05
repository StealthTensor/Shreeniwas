import { SunMedium } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { LogoMark } from '@/components/brand/logo'
import { RANK_TINT_ON_BRAND, RankIcon } from '@/components/domain/rank-badge'
import { Qr } from '@/components/layout/qr'
import { Avatar } from '@/components/ui/avatar'
import { useMemberPhoto } from '@/hooks/use-member-photo'
import { Button } from '@/components/ui/button'
import { Sheet } from '@/components/ui/sheet'
import { useLocaleFormat } from '@/hooks/use-locale'
import { cn } from '@/lib/cn'
import type { Member } from '@/types/domain'
import { fullName, passPayload } from '../meta'
import { Guilloche } from '@/components/brand/guilloche'
import { STATUS_DOT } from './member-card'

interface MemberPassSheetProps {
  member: Member
  open: boolean
  onOpenChange: (open: boolean) => void
}

/**
 * Event pass. The scan panel stays white in dark mode on purpose:
 * scanners need dark modules on a light field, whatever the app theme.
 */
export function MemberPassSheet({ member, open, onOpenChange }: MemberPassSheetProps) {
  const { t } = useTranslation('account')
  const f = useLocaleFormat()
  const name = fullName(member)
  const photo = useMemberPhoto()

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title={t('pass.title')}
      description={t('pass.subtitle')}
      footer={
        <Button variant="primary" size="lg" block onClick={() => onOpenChange(false)}>
          {t('common:actions.done')}
        </Button>
      }
    >
      <article className="overflow-hidden rounded-[28px] border border-zinc-200/80 shadow-[0_18px_40px_-24px_rgb(0_0_0/0.35)] dark:border-zinc-800">
        <header className="relative isolate overflow-hidden surface-brand px-5 pt-5 pb-6 text-white">
          <Guilloche className="-top-24 -right-24 size-[260px] text-sprout/[0.09]" />
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <LogoMark className="size-7" />
              <span className="text-[13px] font-semibold tracking-tight">{t('common:appName')}</span>
            </span>
            <span className="text-[11px] font-medium tracking-[0.14em] text-white/50 uppercase">{t('card.member')}</span>
          </div>
          <div className="mt-5 flex items-center gap-3.5">
            <Avatar name={name} hue={member.avatarHue} size="lg" src={photo} />
            <div className="min-w-0">
              <p className="truncate text-xl leading-tight font-semibold tracking-tight">{name}</p>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="inline-flex h-6 items-center gap-1 rounded-full bg-white/10 px-2 text-xs font-medium">
                  <RankIcon rank={member.rank} className={cn('size-3.5', RANK_TINT_ON_BRAND[member.rank])} />
                  {t(`common:rank.${member.rank}`)}
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs text-white/70">
                  <span aria-hidden className={cn('size-1.5 rounded-full', STATUS_DOT[member.status])} />
                  {t(`common:status.${member.status}`)}
                </span>
              </div>
            </div>
          </div>
        </header>

        <div className="relative bg-white px-5 pt-6 pb-5 text-center text-zinc-900">
          {/* ticket notches */}
          <span aria-hidden className="absolute top-0 -left-3 size-6 -translate-y-1/2 rounded-full bg-white dark:bg-zinc-950" />
          <span aria-hidden className="absolute top-0 -right-3 size-6 -translate-y-1/2 rounded-full bg-white dark:bg-zinc-950" />
          <div className="mx-auto w-fit rounded-2xl border border-zinc-200 p-3">
            <Qr value={passPayload(member)} size={196} className="block text-zinc-950" />
          </div>
          <p className="mt-4 font-mono text-[22px] font-medium tracking-[0.12em]">{member.memberId}</p>
          <p className="indic-relax mt-1 text-[13px] text-zinc-500">{t('pass.scan')}</p>
          <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-dashed border-zinc-200 pt-4 text-left">
            <div>
              <dt className="text-[11px] text-zinc-500">{t('card.since')}</dt>
              <dd className="mt-0.5 text-[13px] font-medium tabular-nums">{f.date(member.joinedAt, { day: 'numeric', month: 'short', year: 'numeric' })}</dd>
            </div>
            <div>
              <dt className="text-[11px] text-zinc-500">{t('card.sponsor')}</dt>
              <dd className="mt-0.5 truncate text-[13px] font-medium">{member.sponsor.name}</dd>
            </div>
          </dl>
        </div>
      </article>

      <p className="indic-relax mt-4 flex items-start gap-2 px-1 text-[13px] text-zinc-500 dark:text-zinc-400">
        <SunMedium className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} />
        {t('pass.brightness')}
      </p>
      <p className="mt-2 px-1 text-center text-[11px] text-zinc-400 dark:text-zinc-500">{t('pass.demo')}</p>
    </Sheet>
  )
}
