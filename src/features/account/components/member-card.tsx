import { Check, Copy, ScanLine } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { LogoMark } from '@/components/brand/logo'
import { RANK_TINT_ON_BRAND, RankIcon } from '@/components/domain/rank-badge'
import { Qr } from '@/components/layout/qr'
import { useLocaleFormat } from '@/hooks/use-locale'
import { Guilloche } from '@/components/brand/guilloche'
import { cn } from '@/lib/cn'
import { tick } from '@/lib/haptics'
import type { Member, MemberStatus } from '@/types/domain'
import { fullName, passPayload } from '../meta'
import { useCopy } from './use-copy'

export const STATUS_DOT: Record<MemberStatus, string> = {
  active: 'bg-emerald-400',
  pending: 'bg-amber-400',
  inactive: 'bg-white/40',
}

/** Fine concentric guilloche — the security-print cue every real membership card carries. */

/** Brand-filled card surface shared by the card and its skeleton. */
const surface =
  'relative isolate overflow-hidden surface-brand rounded-[28px] p-5 text-white '

function Backdrop() {
  return (
    <>
      <Guilloche className="-right-20 -bottom-28 size-[300px] text-sprout/[0.09]" />
    </>
  )
}

interface MemberCardProps {
  member: Member
  onOpen: () => void
}

/** Digital member ID. Whole card opens the event pass; the copy button sits above that target. */
export function MemberCard({ member, onOpen }: MemberCardProps) {
  const { t } = useTranslation('account')
  const f = useLocaleFormat()
  const { copied, copy } = useCopy()
  const name = fullName(member)

  return (
    <section
      aria-label={t('card.label')}
      className={cn(
        surface,
        'transition-transform duration-150 ease-out-quint [&:has(>[data-stretch]:active)]:scale-[0.985] [&:has(>[data-stretch]:active)]:duration-0',
      )}
    >
      <Backdrop />
      <button
        type="button"
        data-stretch
        onClick={() => {
          tick()
          onOpen()
        }}
        aria-label={t('card.open', { name })}
        className="absolute inset-0 rounded-[28px] focus-visible:ring-sprout"
      />

      <div className="pointer-events-none relative flex items-center justify-between gap-3">
        <span className="flex items-center gap-2">
          <LogoMark className="size-7 shadow-none" />
          <span className="text-[13px] font-semibold tracking-tight">{t('common:appName')}</span>
        </span>
        <span className="text-[11px] font-medium tracking-[0.14em] text-white/50 uppercase">{t('card.member')}</span>
      </div>

      <div className="pointer-events-none relative mt-6 flex items-end justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[22px] leading-tight font-semibold tracking-tight">{name}</p>
          <div className="mt-1 flex items-center">
            <span className="font-mono text-[15px] tracking-[0.06em] text-white/70">{member.memberId}</span>
            <button
              type="button"
              onClick={() => {
                tick()
                void copy(member.memberId, t('card.idCopied'))
              }}
              aria-label={t('card.copyId')}
              className="pointer-events-auto relative z-10 -my-2 ml-0.5 inline-flex size-11 items-center justify-center rounded-full text-white/55 transition-[color,background-color,transform] duration-150 hover:bg-white/10 hover:text-white active:scale-90 active:duration-0"
            >
              {copied ? <Check className="size-4 text-sprout" strokeWidth={2.25} /> : <Copy className="size-4" strokeWidth={1.75} />}
            </button>
          </div>
          <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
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
        <span aria-hidden className="shrink-0 rounded-2xl bg-white p-1.5 shadow-[0_6px_16px_-6px_rgb(0_0_0/0.5)]">
          <Qr value={passPayload(member)} size={80} className="block text-forest-950" />
        </span>
      </div>

      <div className="pointer-events-none relative mt-5 flex items-end justify-between gap-3 border-t border-white/10 pt-3.5">
        <dl className="flex min-w-0 gap-6">
          <div className="min-w-0">
            <dt className="truncate text-[11px] text-white/50">{t('card.since')}</dt>
            <dd className="mt-0.5 text-[13px] font-medium whitespace-nowrap tabular-nums">{f.date(member.joinedAt, { month: 'short', year: 'numeric' })}</dd>
          </div>
          <div className="min-w-0">
            <dt className="truncate text-[11px] text-white/50">{t('card.sponsor')}</dt>
            <dd className="mt-0.5 font-mono text-[13px] font-medium">{member.sponsor.memberId}</dd>
          </div>
        </dl>
        <span className="inline-flex shrink-0 items-center gap-1 text-[13px] font-medium text-sprout">
          <ScanLine className="size-4" strokeWidth={1.75} />
          {t('card.showPass')}
        </span>
      </div>
    </section>
  )
}

export function MemberCardSkeleton() {
  return (
    <div className={surface} aria-hidden>
      <Backdrop />
      <div className="flex items-center justify-between">
        <div className="h-7 w-28 rounded-lg bg-white/10" />
        <div className="h-3 w-14 rounded bg-white/10" />
      </div>
      <div className="mt-6 flex items-end justify-between gap-4">
        <div className="flex-1 space-y-2.5">
          <div className="h-6 w-40 rounded-md bg-white/10" />
          <div className="h-4 w-28 rounded-md bg-white/10" />
          <div className="h-6 w-24 rounded-full bg-white/10" />
        </div>
        <div className="size-[92px] rounded-2xl bg-white/10" />
      </div>
      <div className="mt-5 border-t border-white/10 pt-3.5">
        <div className="h-8 w-44 rounded-md bg-white/10" />
      </div>
    </div>
  )
}
