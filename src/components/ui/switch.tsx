import { motion } from 'motion/react'
import { cn } from '@/lib/cn'
import { tick } from '@/lib/haptics'
import { springSnappy } from '@/lib/motion'

interface SwitchProps {
  checked: boolean
  onChange: (checked: boolean) => void
  label: string
  disabled?: boolean
}

export function Switch({ checked, onChange, label, disabled }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => {
        tick()
        onChange(!checked)
      }}
      className={cn(
        'relative inline-flex h-[30px] w-[50px] shrink-0 items-center rounded-full p-[3px] transition-colors duration-200',
        checked ? 'bg-emerald-500 dark:bg-emerald-500' : 'bg-zinc-200 dark:bg-zinc-700',
        disabled && 'opacity-50',
      )}
    >
      <motion.span
        layout
        transition={springSnappy}
        className={cn('size-6 rounded-full bg-white shadow-[0_1px_3px_rgb(0_0_0/0.2)]', checked ? 'ml-auto' : 'ml-0')}
      />
    </button>
  )
}
