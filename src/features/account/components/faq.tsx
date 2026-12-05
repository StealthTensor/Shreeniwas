import { ChevronDown } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ListGroup } from '@/components/ui/list-row'
import { tick } from '@/lib/haptics'
import { EASE_OUT, spring } from '@/lib/motion'

export const FAQ_KEYS = ['payoutDay', 'deductions', 'kycWhy', 'orderTrack', 'joinNew', 'pvBv'] as const
type FaqKey = (typeof FAQ_KEYS)[number]

function Item({ k, open, onToggle }: { k: FaqKey; open: boolean; onToggle: () => void }) {
  const { t } = useTranslation('account')
  const id = useId()
  return (
    <div>
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          id={`${id}-button`}
          onClick={() => {
            tick()
            onToggle()
          }}
          className="flex min-h-14 w-full items-center gap-3 px-4 py-3 text-left transition-colors duration-150 active:bg-zinc-100 active:duration-0 dark:active:bg-zinc-900"
        >
          <span className="indic-relax flex-1 text-[15px] font-medium text-zinc-900 dark:text-zinc-100">{t(`faq.${k}.q`)}</span>
          <motion.span animate={{ rotate: open ? 180 : 0 }} transition={spring} className="shrink-0 text-zinc-400">
            <ChevronDown className="size-4" strokeWidth={2} />
          </motion.span>
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={`${id}-panel`}
            role="region"
            aria-labelledby={`${id}-button`}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6, transition: { duration: 0.12 } }}
            transition={{ duration: 0.24, ease: EASE_OUT }}
          >
            <p className="indic-relax px-4 pb-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{t(`faq.${k}.a`)}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/** One answer open at a time keeps the list scannable on a phone. */
export function Faq() {
  const [open, setOpen] = useState<FaqKey | null>(null)
  return (
    <ListGroup>
      {FAQ_KEYS.map((k) => (
        <Item key={k} k={k} open={open === k} onToggle={() => setOpen((cur) => (cur === k ? null : k))} />
      ))}
    </ListGroup>
  )
}
