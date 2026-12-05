import { useState, type CSSProperties } from 'react'
import { cn } from '@/lib/cn'
import { initials } from '@/lib/format'
import type { MemberStatus } from '@/types/domain'

type Size = 'xs' | 'sm' | 'md' | 'lg' | 'xl'
const sizes: Record<Size, string> = {
  xs: 'size-7 text-[10px]',
  sm: 'size-9 text-xs',
  md: 'size-10 text-[13px]',
  lg: 'size-14 text-base',
  xl: 'size-20 text-2xl',
}
const dotSizes: Record<Size, string> = { xs: 'size-2', sm: 'size-2.5', md: 'size-2.5', lg: 'size-3.5', xl: 'size-4' }

const statusColor: Record<MemberStatus, string> = {
  active: 'bg-emerald-500',
  pending: 'bg-amber-500',
  inactive: 'bg-zinc-300 dark:bg-zinc-600',
}

interface AvatarProps {
  name: string
  hue?: number
  size?: Size
  status?: MemberStatus
  className?: string
  ring?: boolean
  /** Profile photo (data URL or path). Falls back to initials. */
  src?: string | null
}

/** Initials avatar tinted from a stable hue. Light + dark tints via CSS vars. */
export function Avatar({ name, hue = 150, size = 'md', status, className, ring, src }: AvatarProps) {
  const style = { '--h': hue } as CSSProperties
  return (
    <span className={cn('relative inline-flex shrink-0', className)} style={style}>
      <span
        className={cn(
          'inline-flex items-center justify-center rounded-full font-semibold tracking-tight select-none',
          'bg-[hsl(var(--h)_55%_92%)] text-[hsl(var(--h)_45%_28%)] dark:bg-[hsl(var(--h)_30%_17%)] dark:text-[hsl(var(--h)_55%_78%)]',
          ring && 'ring-2 ring-white dark:ring-zinc-950',
          sizes[size],
        )}
        aria-hidden
      >
        {src ? <Photo key={src} src={src} fallback={initials(name)} /> : initials(name)}
      </span>
      {status && (
        <span
          className={cn(
            'absolute right-0 bottom-0 rounded-full ring-2 ring-white dark:ring-zinc-950',
            dotSizes[size],
            statusColor[status],
          )}
        />
      )}
    </span>
  )
}

/** A photo that falls back to initials if it fails to load (the demo photo is not deployed publicly). */
function Photo({ src, fallback }: { src: string; fallback: string }) {
  const [failed, setFailed] = useState(false)
  if (failed) return <>{fallback}</>
  return <img src={src} alt="" onError={() => setFailed(true)} className="size-full rounded-full object-cover" />
}
