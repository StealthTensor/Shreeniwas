import { Minus, Plus, Trash2 } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/cn'
import { tick } from '@/lib/haptics'
import { springSnappy } from '@/lib/motion'

export type StepperVariant = 'default' | 'brand' | 'outline' | 'ink'

const surface: Record<StepperVariant, string> = {
  default: 'bg-zinc-100 text-zinc-900 dark:bg-zinc-900 dark:text-zinc-50',
  outline: 'border border-zinc-200 bg-white text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50',
  brand: 'bg-white/10 text-white',
  ink: 'bg-forest-700 text-white dark:bg-zinc-100 dark:text-zinc-900',
}

const btn: Record<StepperVariant, string> = {
  default: 'hover:bg-white active:bg-white dark:hover:bg-zinc-800 dark:active:bg-zinc-800',
  outline: 'hover:bg-zinc-100 active:bg-zinc-100 dark:hover:bg-zinc-900 dark:active:bg-zinc-900',
  brand: 'hover:bg-white/10 active:bg-white/15',
  ink: 'hover:bg-white/10 active:bg-white/15 dark:hover:bg-zinc-900/[0.07] dark:active:bg-zinc-900/10',
}

interface StepButtonProps {
  label: string
  icon: ReactNode
  disabled?: boolean
  onPress: () => void
  variant: StepperVariant
  enterX?: number
}

function StepButton({ label, icon, disabled, onPress, variant, enterX = 0 }: StepButtonProps) {
  return (
    <motion.button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      initial={enterX ? { x: enterX, opacity: 0 } : false}
      animate={{ x: 0, opacity: 1 }}
      transition={springSnappy}
      onClick={() => {
        tick()
        onPress()
      }}
      className={cn(
        'inline-flex size-11 shrink-0 items-center justify-center rounded-[14px] transition-[background-color,transform,opacity] duration-150 ease-out-quint active:scale-[0.9] active:duration-0 disabled:opacity-30 disabled:active:scale-100 [&_svg]:size-[18px]',
        btn[variant],
      )}
    >
      {icon}
    </motion.button>
  )
}

interface QtyStepperProps {
  value: number
  max: number
  /** Lowest value − can reach. With `onRemove`, the − at 1 becomes a remove button instead. */
  min?: number
  onChange: (value: number) => void
  onRemove?: () => void
  /** Group label read by screen readers, e.g. "Quantity of Bio-Mileager E-20". */
  label: string
  variant?: StepperVariant
  /** Slide the buttons out from the centre on mount (the add → stepper morph). */
  morph?: boolean
  className?: string
}

/** − qty + with a direction-aware digit roll. 44px targets; + disables at the cap. */
export function QtyStepper({ value, max, min = 1, onChange, onRemove, label, variant = 'default', morph, className }: QtyStepperProps) {
  const { t } = useTranslation('shop')
  const [prev, setPrev] = useState(value)
  const [dir, setDir] = useState(1)
  if (prev !== value) {
    setDir(value > prev ? 1 : -1)
    setPrev(value)
  }
  const showRemove = Boolean(onRemove) && value <= 1

  return (
    <div role="group" aria-label={label} className={cn('flex h-11 items-center justify-between rounded-2xl', surface[variant], className)}>
      <StepButton
        variant={variant}
        enterX={morph ? 20 : 0}
        label={showRemove ? t('stepper.remove') : t('stepper.decrease')}
        icon={showRemove ? <Trash2 strokeWidth={1.75} /> : <Minus strokeWidth={2} />}
        disabled={!showRemove && value <= min}
        onPress={() => (showRemove ? onRemove?.() : onChange(value - 1))}
      />
      <output aria-live="polite" className="relative flex h-full min-w-8 flex-1 items-center justify-center overflow-hidden text-[15px] font-semibold tabular-nums">
        <AnimatePresence mode="popLayout" initial={false} custom={dir}>
          <motion.span
            key={value}
            custom={dir}
            variants={{
              enter: (d: number) => ({ y: d * 14, opacity: 0 }),
              center: { y: 0, opacity: 1 },
              exit: (d: number) => ({ y: d * -14, opacity: 0 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={springSnappy}
          >
            {value}
          </motion.span>
        </AnimatePresence>
      </output>
      <StepButton
        variant={variant}
        enterX={morph ? -20 : 0}
        label={value >= max ? t('stepper.max', { count: max }) : t('stepper.increase')}
        icon={<Plus strokeWidth={2} />}
        disabled={value >= max}
        onPress={() => onChange(value + 1)}
      />
    </div>
  )
}
