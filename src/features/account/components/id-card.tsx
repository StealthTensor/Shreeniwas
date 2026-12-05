import { useTranslation } from 'react-i18next'
import { Avatar } from '@/components/ui/avatar'
import { COMPANY } from '@/data/company'
import { cn } from '@/lib/cn'
import type { Member } from '@/types/domain'

interface IdCardProps {
  member: Member
  photo: string | null
  className?: string
}

/**
 * The portal's member Identity Card: company logo, photo, Name, Member ID, Mobile No.,
 * Address, City, company footer. Always white like the printed card, in both themes.
 */
export function IdCard({ member, photo, className }: IdCardProps) {
  const { t } = useTranslation('account')
  const { address } = member
  const fullName = `${member.firstName} ${member.lastName}`
  const rows = [
    { key: 'name', label: t('idCard.name'), value: fullName.toUpperCase() },
    { key: 'memberId', label: t('idCard.memberId'), value: member.memberId },
    { key: 'mobile', label: t('idCard.mobile'), value: member.phone },
    { key: 'address', label: t('idCard.address'), value: [address.line1, address.landmark].filter(Boolean).join(', ') },
    { key: 'city', label: t('idCard.city'), value: address.city },
  ]

  return (
    <article
      aria-label={t('idCard.heading')}
      className={cn('mx-auto w-full max-w-[320px] overflow-hidden rounded-2xl bg-white text-zinc-900 shadow-sm ring-1 ring-zinc-200', className)}
    >
      <div className="h-1.5 bg-forest-700" />
      <div className="bg-gradient-to-b from-zinc-50 to-white px-6 pt-4 pb-3">
        <img src="/brand/logo.png" alt={COMPANY.name} width={230} height={50} className="mx-auto h-auto w-[200px]" />
      </div>

      <div className="flex flex-col items-center px-6">
        <span className="rounded-full p-1 ring-1 ring-zinc-200">
          <Avatar name={fullName} src={photo} size="xl" className="[&>span]:size-28 [&>span]:text-3xl" />
        </span>
        <h2 className="mt-3 text-[15px] font-semibold tracking-tight text-forest-700">{t('idCard.heading')}</h2>
      </div>

      <dl className="m-0 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2 px-6 pt-3 pb-5 text-[13px] leading-snug">
        {rows.map((r) => (
          <div key={r.key} className="contents">
            <dt className="indic-relax font-semibold text-zinc-700">{r.label}</dt>
            <dd className={cn('m-0 break-words text-zinc-900', r.key === 'memberId' && 'font-medium tabular-nums', r.key === 'mobile' && 'tabular-nums')}>
              {r.value}
            </dd>
          </div>
        ))}
      </dl>

      <footer className="rounded-t-[20px] bg-forest-700 px-5 pt-3 pb-3.5 text-center text-[11px] leading-snug text-white">
        <p className="font-semibold">{COMPANY.legalName}</p>
        <p className="mt-0.5 text-white/85">
          {COMPANY.address}, {COMPANY.city}
        </p>
      </footer>
    </article>
  )
}
