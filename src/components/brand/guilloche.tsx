import { cn } from '@/lib/cn'

/** Banknote-style concentric linework. Sits behind content on brand surfaces. */
export function Guilloche({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 200 200" fill="none" stroke="currentColor" className={cn('pointer-events-none absolute -z-10', className)}>
      {Array.from({ length: 11 }, (_, i) => (
        <circle key={i} cx="100" cy="100" r={18 + i * 8} strokeWidth={0.5} />
      ))}
    </svg>
  )
}
