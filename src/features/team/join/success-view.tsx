import { Check, Copy, Share2 } from 'lucide-react'
import { motion } from 'motion/react'
import { useTranslation } from 'react-i18next'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useLocaleFormat } from '@/hooks/use-locale'
import { enter, springSnappy } from '@/lib/motion'
import type { Side } from '@/types/domain'
import { useShareActions } from '../lib/share'

export interface JoinResult {
  memberId: string
  name: string
  side: Side
}

/** The moment that matters: the new ID, big and copyable, before anything else. */
export function SuccessView({ result }: { result: JoinResult }) {
  const { t } = useTranslation('team')
  const { copy, share } = useShareActions()
  const f = useLocaleFormat()
  const first = result.name.split(/\s+/)[0] ?? result.name
  const shareText = t('join.success.shareText', { name: first, id: result.memberId })

  return (
    <div className="px-5 pt-6 text-center">
      <motion.span
        initial={{ scale: 0.4, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={springSnappy}
        className="mx-auto flex size-16 items-center justify-center rounded-full bg-emerald-500 text-white shadow-[0_10px_30px_-10px_rgb(16_185_129/0.6)] dark:bg-emerald-500"
      >
        <Check className="size-8" strokeWidth={2.5} />
      </motion.span>

      <motion.div {...enter(1)}>
        <h2 className="mt-6 text-[26px] leading-tight font-semibold tracking-tight" role="status">
          {t('join.success.title', { name: first })}
        </h2>
        <p className="indic-relax mx-auto mt-2 max-w-[300px] text-[15px] text-zinc-500 dark:text-zinc-400">
          {t('join.success.body', { name: result.name, side: t(`common:side.${result.side}`).toLocaleLowerCase(f.lng) })}
        </p>
      </motion.div>

      <motion.div {...enter(2)}>
        <Card pad="lg" className="mt-7 text-center">
          <p className="text-[13px] font-medium text-zinc-500 dark:text-zinc-400">{t('join.success.idLabel')}</p>
          <p className="mt-2 font-mono text-[30px] leading-none font-semibold tracking-[0.04em] text-zinc-900 dark:text-zinc-50">{result.memberId}</p>
          <div className="mt-3 flex justify-center">
            <Badge tone="warning" dot>
              {t('join.success.pending')}
            </Badge>
          </div>
          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <Button variant="secondary" leading={<Copy className="size-4" strokeWidth={1.75} />} onClick={() => void copy(result.memberId)}>
              {t('common:actions.copy')}
            </Button>
            <Button
              variant="secondary"
              leading={<Share2 className="size-4" strokeWidth={1.75} />}
              onClick={() => void share({ title: t('join.success.shareTitle'), text: shareText }, shareText)}
            >
              {t('common:actions.share')}
            </Button>
          </div>
        </Card>
        <p className="indic-relax mx-auto mt-4 max-w-[300px] text-[13px] text-zinc-500 dark:text-zinc-400">{t('join.success.next')}</p>
      </motion.div>
    </div>
  )
}
