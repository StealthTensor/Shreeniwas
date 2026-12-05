import { Network } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Avatar } from '@/components/ui/avatar'
import { useMemberPhoto } from '@/hooks/use-member-photo'
import { Card } from '@/components/ui/card'
import { useLocaleFormat } from '@/hooks/use-locale'
import { tick } from '@/lib/haptics'
import type { DownlineMember } from '@/types/domain'

interface PositionCardProps {
  member: DownlineMember
  self: { name: string; hue: number }
  /** Present when this member sits within the three levels the tree can show. */
  treeHref?: string
}

/** "Where are they?" — a you→member chain with one dot per level in between. */
export function PositionCard({ member, self, treeHref }: PositionCardProps) {
  const photo = useMemberPhoto()
  const { t } = useTranslation('team')
  const f = useLocaleFormat()
  const steps = Math.max(0, member.level - 1)
  const first = member.name.split(/\s+/)[0] ?? member.name
  const sideWord = t(`common:side.${member.side}`).toLocaleLowerCase(f.lng)

  return (
    <Card pad="lg">
      <h2 className="text-[15px] font-semibold tracking-tight">{t('member.positionTitle')}</h2>

      <div className="mt-5 flex items-center" role="img" aria-label={t('member.chainLabel', { count: member.level, side: sideWord })}>
        <span className="flex flex-col items-center gap-1.5">
          <Avatar name={self.name} hue={self.hue} size="sm" src={photo} />
          <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">{t('tree.you')}</span>
        </span>
        <span className="mb-5 flex flex-1 items-center">
          {Array.from({ length: steps }, (_, i) => (
            <span key={i} className="flex flex-1 items-center">
              <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
              <span className="size-2 shrink-0 rounded-full bg-zinc-300 dark:bg-zinc-700" />
            </span>
          ))}
          <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
        </span>
        <span className="flex flex-col items-center gap-1.5">
          <Avatar name={member.name} hue={member.avatarHue} status={member.status} size="sm" ring />
          <span className="max-w-16 truncate text-[11px] font-medium text-zinc-900 dark:text-zinc-100">{first}</span>
        </span>
      </div>

      <p className="indic-relax mt-4 text-[13px] leading-relaxed text-zinc-600 dark:text-zinc-400">
        {t('member.positionBody', { count: member.level, name: first, side: sideWord })}
      </p>

      {treeHref && (
        <Link
          to={treeHref}
          onClick={() => tick()}
          className="mt-2 -ml-1 inline-flex min-h-11 items-center gap-1.5 rounded-xl px-1 text-[13px] font-semibold text-zinc-900 underline-offset-4 hover:underline dark:text-zinc-100"
        >
          <Network className="size-4" strokeWidth={1.75} />
          {t('member.showInTree')}
        </Link>
      )}
    </Card>
  )
}
