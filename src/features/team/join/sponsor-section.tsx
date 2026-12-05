import { BadgeCheck, CircleAlert, CircleCheck } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Field, Select, TextInput } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import { formatNumber } from '@/lib/format'
import { useTeamSummary } from '@/services/queries'
import { useSession } from '@/state/session'
import type { Side } from '@/types/domain'
import { FormSection, type SectionProps } from './form-section'
import type { Lookup } from './use-lookup'

interface SponsorSectionProps extends SectionProps {
  sponsor: Lookup
  /** Show "no member has this ID" only once the member has tried to continue or left the field. */
  showLookupErrors: boolean
}

/** Portal REGISTER › Sponsor Information: Sponsor ID, Sponsor Name (looked up), Position. */
export function SponsorSection({ draft, update, touch, error, sponsor, showLookupErrors }: SponsorSectionProps) {
  const { t } = useTranslation('team')
  const selfId = useSession((s) => s.memberId)
  const { data: team } = useTeamSummary()
  const missing = showLookupErrors && sponsor.notFound ? t('join.sponsor.notFound') : null
  const idError = error('sponsorMemberId') ?? missing
  const isSelf = sponsor.found?.memberId === selfId
  const leg = isSelf ? team?.[draft.side] : undefined

  const status = sponsor.loading ? (
    <Spinner className="mr-2.5 text-zinc-400" />
  ) : sponsor.found ? (
    <CircleCheck className="mr-2.5 size-5 text-emerald-500" strokeWidth={1.75} />
  ) : missing ? (
    <CircleAlert className="mr-2.5 size-5 text-rose-500" strokeWidth={1.75} />
  ) : undefined

  return (
    <FormSection icon={BadgeCheck} title={t('join.sponsor.title')}>
      <Field label={t('join.sponsor.id')} required hint={t('join.sponsor.idHint')} error={idError}>
        {(id, describedBy) => (
          <TextInput
            id={id}
            aria-describedby={describedBy}
            aria-required
            invalid={Boolean(idError)}
            value={draft.sponsorMemberId}
            onChange={(e) => update({ sponsorMemberId: e.target.value.toUpperCase().replace(/\s/g, '') })}
            onBlur={() => touch('sponsorMemberId')}
            trailing={status}
            className="font-mono tracking-wide uppercase"
            autoCapitalize="characters"
            autoComplete="off"
            spellCheck={false}
            maxLength={9}
            data-field="sponsorMemberId"
          />
        )}
      </Field>

      <div className="space-y-1.5 px-1">
        <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">{t('join.sponsor.name')}</p>
        <p className="min-h-6 text-[15px] text-zinc-600 italic dark:text-zinc-400" aria-live="polite">
          {sponsor.found ? (isSelf ? t('join.sponsor.isYou', { name: sponsor.found.name.toUpperCase() }) : sponsor.found.name.toUpperCase()) : '—'}
        </p>
      </div>

      <Field
        label={t('join.sponsor.position')}
        required
        error={error('side')}
        hint={leg ? t('join.sponsor.legStats', { count: leg.count, value: formatNumber(leg.count), pv: formatNumber(leg.pv) }) : t('join.sponsor.positionHint')}
      >
        {(id, describedBy) => (
          <Select id={id} aria-describedby={describedBy} aria-required value={draft.side} onChange={(e) => update({ side: e.target.value as Side })} data-field="side">
            <option value="left">{t('join.sponsor.positions.left')}</option>
            <option value="right">{t('join.sponsor.positions.right')}</option>
          </Select>
        )}
      </Field>
    </FormSection>
  )
}
