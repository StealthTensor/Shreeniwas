import { cn } from '@/lib/cn'

interface SpinnerProps {
  className?: string
}

/** 12-tick spinner, iOS-style. Inherits currentColor. */
export function Spinner({ className }: SpinnerProps) {
  return (
    <span role="status" aria-label="Loading" className={cn('relative inline-block size-4', className)}>
      {Array.from({ length: 8 }, (_, i) => (
        <span
          key={i}
          className="absolute top-0 left-1/2 h-[30%] w-[2px] -translate-x-1/2 origin-[50%_166%] rounded-full bg-current"
          style={{
            transform: `rotate(${i * 45}deg)`,
            opacity: 0.15 + (i / 8) * 0.85,
            animation: `spinner-fade 0.8s linear ${(i - 8) * 0.1}s infinite`,
          }}
        />
      ))}
    </span>
  )
}
