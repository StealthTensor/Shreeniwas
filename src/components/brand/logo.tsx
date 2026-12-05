import { cn } from '@/lib/cn'

/** Original mark: a fuel drop holding a leaf vein — "herbal fuel". */
export function LogoMark({ className, tile = true }: { className?: string; tile?: boolean }) {
  const drop = (
    <>
      <path
        d="M12 2.6c-.3 0-.55.15-.74.38C8.6 6.3 5.6 10.3 5.6 14a6.4 6.4 0 0 0 12.8 0c0-3.7-3-7.7-5.66-11.02A.95.95 0 0 0 12 2.6Z"
        className="fill-sprout"
      />
      <path d="M12 19.2v-7.4M12 15.1l2.5-2.3M12 13l-2.1-1.9" className="stroke-forest-950" strokeWidth={1.35} strokeLinecap="round" fill="none" />
    </>
  )
  if (!tile) {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden>
        {drop}
      </svg>
    )
  }
  return (
    <span className={cn('relative inline-flex items-center justify-center overflow-hidden rounded-[30%] bg-white ring-1 ring-black/5', className)} aria-hidden>
      <img src="/brand/emblem.png" alt="" className="size-[86%] object-contain" />
    </span>
  )
}

/** Company logo, rendered from the vector logo on shreeniwas.com (690×149, sharp up to ~230px wide on a 3× screen). */
export function BrandLogo({ className }: { className?: string }) {
  return (
    <span className={cn('inline-block', className)}>
      <img src="/brand/logo.png" alt="Shreeniwas Innovations Pvt. Ltd." width={690} height={149} className="h-auto w-full" />
    </span>
  )
}

/** Product logo: Bio-Mileager (480×299). */
export function BioMileagerLogo({ className }: { className?: string }) {
  return (
    <span className={cn('inline-block', className)}>
      <img src="/brand/bio-mileager.png" alt="Bio-Mileager" width={480} height={299} className="h-auto w-full" />
    </span>
  )
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex flex-col leading-none', className)}>
      <span className="text-[15px] font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">Shreeniwas</span>
      <span className="mt-1 text-[11px] font-medium tracking-wide text-zinc-500 dark:text-zinc-400">Bio-Mileager</span>
    </span>
  )
}
