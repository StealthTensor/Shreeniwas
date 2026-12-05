import { Crosshair, UserRound } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { RankBadge } from '@/components/domain/rank-badge'
import { Avatar } from '@/components/ui/avatar'
import { useMemberPhoto } from '@/hooks/use-member-photo'
import { Badge } from '@/components/ui/badge'
import { Button, ButtonLink } from '@/components/ui/button'
import { Sheet } from '@/components/ui/sheet'
import { useLocaleFormat } from '@/hooks/use-locale'
import { formatNumber } from '@/lib/format'
import { STATUS_TONE } from '../lib/legs'
import { legCounts, type IndexedNode } from './tree-layout'

interface NodeSheetProps {
  item: IndexedNode | null
  isSelf: boolean
  isFocus: boolean
  onClose: () => void
  onFocus: (memberId: string) => void
}

/** Hold-for-details: everything about one spot in the tree, plus where to go next. */
export function NodeSheet({ item, isSelf, isFocus, onClose, onFocus }: NodeSheetProps) {
  const photo = useMemberPhoto()
  const { t } = useTranslation('team')
  const f = useLocaleFormat()
  const node = item?.node
  const legs = item ? legCounts(item.node, item.depth) : null

  const stats = node
    ? [
        { key: 'pv', value: formatNumber(node.pv) },
        { key: 'bv', value: formatNumber(node.bv) },
        ...(legs
          ? [
              { key: 'left', value: formatNumber(legs.left) },
              { key: 'right', value: formatNumber(legs.right) },
            ]
          : [{ key: 'below', value: formatNumber(node.downlineCount) }]),
      ]
    : []

  return (
    <Sheet
      open={item !== null}
      onOpenChange={(open) => !open && onClose()}
      title={node ? (isSelf ? t('tree.you') : node.name) : t('tree.title')}
      hideTitle
      footer={
        node && (
          <div className="grid grid-cols-2 gap-2.5">
            <Button
              variant="secondary"
              disabled={isFocus}
              leading={<Crosshair className="size-[18px]" strokeWidth={1.75} />}
              onClick={() => {
                onFocus(node.memberId)
                onClose()
              }}
            >
              {t('tree.focusHere')}
            </Button>
            <ButtonLink
              to={isSelf ? '/app/account/profile' : `/app/team/members/${node.memberId}`}
              variant="primary"
              leading={<UserRound className="size-[18px]" strokeWidth={1.75} />}
            >
              {isSelf ? t('tree.myProfile') : t('tree.viewProfile')}
            </ButtonLink>
          </div>
        )
      }
    >
      {node && item && (
        <div>
          <div className="flex items-center gap-3.5">
            <Avatar name={node.name} hue={node.avatarHue} status={node.status} size="lg" src={isSelf ? photo : null} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-lg leading-tight font-semibold tracking-tight">{node.name}</p>
              <p className="mt-0.5 font-mono text-[13px] text-zinc-500 dark:text-zinc-400">{node.memberId}</p>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <Badge tone={STATUS_TONE[node.status]} dot size="sm">
                  {t(`common:status.${node.status}`)}
                </Badge>
                <RankBadge rank={node.rank} className="h-5 px-1.5 text-[11px]" />
              </div>
            </div>
          </div>

          <dl className="mt-5 grid grid-cols-4 gap-2 rounded-2xl bg-zinc-100/70 p-3 dark:bg-zinc-900/60">
            {stats.map((s) => (
              <div key={s.key} className="min-w-0 text-center">
                <dt className="truncate text-[11px] text-zinc-500 dark:text-zinc-400">{t(`tree.stat.${s.key}`)}</dt>
                <dd className="mt-1 text-[17px] leading-none font-semibold tracking-tight tabular-nums">{s.value}</dd>
              </div>
            ))}
          </dl>

          <dl className="mt-4 divide-y divide-zinc-100 text-sm dark:divide-zinc-900">
            {!isSelf && (
              <div className="flex items-center justify-between gap-3 py-2.5">
                <dt className="text-zinc-500 dark:text-zinc-400">{t('tree.position')}</dt>
                <dd className="text-right font-medium">
                  {t('tree.positionValue', { level: item.depth, side: t(`common:side.${node.side}`).toLocaleLowerCase(f.lng) })}
                </dd>
              </div>
            )}
            <div className="flex items-center justify-between gap-3 py-2.5">
              <dt className="text-zinc-500 dark:text-zinc-400">{t('tree.city')}</dt>
              <dd className="font-medium">{node.city}</dd>
            </div>
            <div className="flex items-center justify-between gap-3 py-2.5">
              <dt className="text-zinc-500 dark:text-zinc-400">{t('tree.joined')}</dt>
              <dd className="font-medium tabular-nums">{f.date(node.joinedAt, { day: 'numeric', month: 'short', year: 'numeric' })}</dd>
            </div>
          </dl>
        </div>
      )}
    </Sheet>
  )
}
