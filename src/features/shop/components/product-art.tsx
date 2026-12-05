import { useId } from 'react'
import { cn } from '@/lib/cn'
import type { Product } from '@/types/domain'
import { volumeMl } from '../lib'

type Tone = Product['tone']
type Detail = 'full' | 'simple'

/**
 * Tone → CSS custom properties consumed by the SVG (hi/base/lo = cylindrical shading,
 * ink = label print). Tile tint differs per theme; the object itself stays physical.
 */
const TONE: Record<Tone, { tile: string; vars: string }> = {
  sprout: {
    tile: 'bg-lime-50 dark:bg-lime-300/[0.07]',
    vars: '[--art-hi:var(--color-lime-100)] [--art-base:var(--color-lime-300)] [--art-lo:var(--color-forest-500)] [--art-ink:var(--color-forest-900)]',
  },
  amber: {
    tile: 'bg-amber-50 dark:bg-amber-300/[0.07]',
    vars: '[--art-hi:var(--color-amber-200)] [--art-base:var(--color-amber-400)] [--art-lo:var(--color-amber-700)] [--art-ink:var(--color-amber-950)]',
  },
  sky: {
    tile: 'bg-sky-50 dark:bg-sky-300/[0.07]',
    vars: '[--art-hi:var(--color-sky-200)] [--art-base:var(--color-sky-400)] [--art-lo:var(--color-sky-800)] [--art-ink:var(--color-sky-950)]',
  },
  rose: {
    tile: 'bg-rose-50 dark:bg-rose-300/[0.07]',
    vars: '[--art-hi:var(--color-rose-300)] [--art-base:var(--color-rose-500)] [--art-lo:var(--color-rose-900)] [--art-ink:var(--color-rose-950)]',
  },
  violet: {
    tile: 'bg-violet-50 dark:bg-violet-300/[0.07]',
    vars: '[--art-hi:var(--color-violet-200)] [--art-base:var(--color-violet-400)] [--art-lo:var(--color-violet-800)] [--art-ink:var(--color-violet-950)]',
  },
  zinc: {
    tile: 'bg-zinc-100 dark:bg-zinc-800/40',
    vars: '[--art-hi:var(--color-zinc-50)] [--art-base:var(--color-zinc-300)] [--art-lo:var(--color-zinc-600)] [--art-ink:var(--color-zinc-900)]',
  },
}

const THEME_VARS =
  '[--art-cap:var(--color-zinc-900)] [--art-label:var(--color-white)] [--art-shadow:rgb(0_0_0/0.16)] dark:[--art-cap:var(--color-zinc-700)] dark:[--art-label:var(--color-zinc-100)] dark:[--art-shadow:rgb(0_0_0/0.7)]'

/** 100 ml stands at 82% of the frame, 1 L at full height (log scale reads as "bigger", not "different"). */
function standScale(size: string): number {
  const t = (Math.log(volumeMl(size)) - Math.log(100)) / (Math.log(1000) - Math.log(100))
  return 0.82 + 0.18 * Math.max(0, Math.min(1, t))
}

const v = (name: string) => `var(--art-${name})`

interface Ids {
  body: string
  label: string
  glow: string
  blur: string
}

/** Shared gradients: cylindrical body shading, label curvature, backlight glow, floor blur. */
function Defs({ ids }: { ids: Ids }) {
  return (
    <defs>
      <linearGradient id={ids.body} x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" style={{ stopColor: v('lo') }} />
        <stop offset="0.24" style={{ stopColor: v('base') }} />
        <stop offset="0.42" style={{ stopColor: v('hi') }} />
        <stop offset="0.7" style={{ stopColor: v('base') }} />
        <stop offset="1" style={{ stopColor: v('lo') }} />
      </linearGradient>
      <linearGradient id={ids.label} x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor="#000" stopOpacity="0.16" />
        <stop offset="0.3" stopColor="#000" stopOpacity="0" />
        <stop offset="0.75" stopColor="#000" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity="0.2" />
      </linearGradient>
      <radialGradient id={ids.glow} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" style={{ stopColor: v('base') }} stopOpacity="0.55" />
        <stop offset="1" style={{ stopColor: v('base') }} stopOpacity="0" />
      </radialGradient>
      <filter id={ids.blur} x="-50%" y="-200%" width="200%" height="500%">
        <feGaussianBlur stdDeviation="2.4" />
      </filter>
    </defs>
  )
}

/** Leaf mark + printed size + two hairline "copy" bars. Centred on cx. */
function Label({ cx, y, w, h, size, detail, ids }: { cx: number; y: number; w: number; h: number; size: string; detail: Detail; ids: Ids }) {
  const x = cx - w / 2
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={1.5} style={{ fill: v('label') }} />
      <rect x={x} y={y} width={w} height={2.2} style={{ fill: v('lo') }} />
      <rect x={x} y={y + h - 2.2} width={w} height={2.2} style={{ fill: v('lo') }} />
      <g transform={`translate(${cx - 5} ${y + 6})`} style={{ fill: v('ink') }}>
        <path d="M1 9.5C1 4.5 4 1 9.5 0.5C9.5 6 6 9.5 1 9.5Z" />
        <path d="M2 8.6L7.2 3.3" stroke={v('label')} strokeWidth="0.7" strokeLinecap="round" />
      </g>
      {detail === 'full' && (
        <>
          <text
            x={cx}
            y={y + h * 0.62}
            textAnchor="middle"
            className="font-sans"
            style={{ fill: v('ink'), fontSize: 7.4, fontWeight: 650, letterSpacing: 0.2 }}
          >
            {size}
          </text>
          <rect x={cx - 10} y={y + h * 0.72} width={20} height={1.3} rx={0.65} style={{ fill: v('ink') }} opacity={0.32} />
          <rect x={cx - 6.5} y={y + h * 0.72 + 3.2} width={13} height={1.3} rx={0.65} style={{ fill: v('ink') }} opacity={0.18} />
        </>
      )}
      <rect x={x} y={y} width={w} height={h} fill={`url(#${ids.label})`} />
    </g>
  )
}

/** Additive: slim shouldered bottle, ribbed cap. */
function Bottle({ ids, size, detail }: { ids: Ids; size: string; detail: Detail }) {
  return (
    <g>
      <rect x={50} y={39} width={20} height={5} rx={1} style={{ fill: v('lo') }} />
      <path d="M52 43V50C52 55 40 57 39 64V128Q39 134 45 134H75Q81 134 81 128V64C80 57 68 55 68 50V43Z" fill={`url(#${ids.body})`} />
      <rect x={48} y={19} width={24} height={22} rx={3.5} style={{ fill: v('cap') }} />
      <g stroke="#fff" strokeOpacity={0.14} strokeWidth={0.9}>
        {[52, 55, 58, 61, 64, 67].map((x) => (
          <line key={x} x1={x} x2={x} y1={23} y2={38} />
        ))}
      </g>
      <rect x={48} y={19} width={24} height={2.6} rx={1.3} fill="#fff" opacity={0.18} />
      <Label cx={60} y={80} w={42} h={36} size={size} detail={detail} ids={ids} />
      <rect x={44.5} y={66} width={3.6} height={58} rx={1.8} fill="#fff" opacity={0.42} />
      <rect x={76} y={70} width={1.6} height={50} rx={0.8} fill="#fff" opacity={0.16} />
    </g>
  )
}

/** Lubricant: 1 L jug with an integrated handle (true cut-out) and offset spout. */
function Jug({ ids, size, detail }: { ids: Ids; size: string; detail: Detail }) {
  return (
    <g>
      <rect x={71} y={36} width={14} height={9} rx={1} style={{ fill: v('lo') }} />
      <path
        fillRule="evenodd"
        d="M30 128V44Q30 36 38 36H55Q62 36 62 43V50H67L70.5 43H85.5L89 50Q91 51 91 56V128Q91 134 85 134H36Q30 134 30 128ZM40 41.5H52.5Q56 41.5 56 45Q56 48.5 52.5 48.5H40Q36.5 48.5 36.5 45Q36.5 41.5 40 41.5Z"
        fill={`url(#${ids.body})`}
      />
      <rect x={70} y={24} width={16} height={14} rx={3} style={{ fill: v('cap') }} />
      <rect x={70} y={24} width={16} height={2.4} rx={1.2} fill="#fff" opacity={0.18} />
      <rect x={34} y={60} width={4} height={66} rx={2} fill="#fff" opacity={0.28} />
      <g style={{ fill: v('ink') }} opacity={0.35}>
        {[72, 86, 100, 114].map((y) => (
          <rect key={y} x={34} y={y} width={2.4} height={0.9} />
        ))}
      </g>
      <Label cx={64} y={66} w={40} h={46} size={size} detail={detail} ids={ids} />
      <rect x={86} y={60} width={1.8} height={62} rx={0.9} fill="#fff" opacity={0.18} />
    </g>
  )
}

/** Care: straight tin with domed shoulder, rolled rims and a short nozzle cap. */
function Tin({ ids, size, detail }: { ids: Ids; size: string; detail: Detail }) {
  return (
    <g>
      <rect x={54.5} y={33} width={11} height={5} rx={1} style={{ fill: v('lo') }} />
      <path d="M38 50C38 41 49 36 60 36C71 36 82 41 82 50V129Q82 134 77 134H43Q38 134 38 129Z" fill={`url(#${ids.body})`} />
      <rect x={52} y={21} width={16} height={14} rx={3} style={{ fill: v('cap') }} />
      <rect x={52} y={21} width={16} height={2.4} rx={1.2} fill="#fff" opacity={0.18} />
      <rect x={38} y={49} width={44} height={2.4} style={{ fill: v('lo') }} opacity={0.45} />
      <rect x={38} y={126} width={44} height={2.4} style={{ fill: v('lo') }} opacity={0.45} />
      <Label cx={60} y={70} w={44} h={42} size={size} detail={detail} ids={ids} />
      <rect x={43.5} y={54} width={3.4} height={70} rx={1.7} fill="#fff" opacity={0.45} />
      <rect x={77} y={56} width={1.5} height={66} rx={0.75} fill="#fff" opacity={0.16} />
    </g>
  )
}

const SHAPE = { petrol: Bottle, diesel: Jug, combo: Tin } as const

interface ProductArtProps {
  product: Pick<Product, 'id' | 'category' | 'tone' | 'size'>
  /** `simple` drops printed text for thumbnails where it would only be noise. */
  detail?: Detail
  /** No tinted tile — for placing the object on a coloured surface. */
  bare?: boolean
  className?: string
}

/**
 * Generated packshot: a category silhouette tinted by the product tone, with a printed
 * label, gloss, backlight and floor shadow. Pure SVG — crisp from 40px thumbs to hero size.
 */
/** Real Bio-Mileager pack shots (company's public store images). */
const PHOTO: Record<string, string> = {
  'bm-e20': '/products/e20-50x10.webp',
  'bm-enhancer': '/products/e20-250x2.webp',
  'e20-250x4': '/products/e20-250x4.webp',
  'e20-250x8': '/products/e20-250x8.webp',
  'bm-diesel': '/products/diesel-250x2.webp',
  'diesel-250x4': '/products/diesel-250x4.webp',
  'diesel-250x8': '/products/diesel-250x8.webp',
  'lube-4t': '/products/diesel-100x5.webp',
  'coolant-ll': '/products/duo-250-1x1.webp',
  'duo-250-2x2': '/products/duo-250-2x2.webp',
  'duo-4x4': '/products/duo-4x4.webp',
  'fs-cleaner': '/products/mix-50-100.webp',
  'mix-family': '/products/mix-family.webp',
}

export function ProductArt({ product, detail = 'full', bare, className }: ProductArtProps) {
  const photo = PHOTO[product.id]
  if (photo) {
    return (
      <div aria-hidden className={cn('relative overflow-hidden', !bare && 'bg-white', className)}>
        <img src={photo} alt="" loading="lazy" decoding="async" className={cn('absolute inset-0 size-full object-contain', detail === 'full' ? 'p-2' : 'p-0.5')} />
      </div>
    )
  }
  return <ProductSvg product={product} detail={detail} bare={bare} className={className} />
}

function ProductSvg({ product, detail = 'full', bare, className }: ProductArtProps) {
  const uid = useId().replace(/:/g, '')
  const ids: Ids = { body: `b${uid}`, label: `l${uid}`, glow: `g${uid}`, blur: `s${uid}` }
  const tone = TONE[product.tone]
  const s = standScale(product.size)
  const Shape = SHAPE[product.category]

  return (
    <div aria-hidden className={cn('relative overflow-hidden', THEME_VARS, tone.vars, !bare && tone.tile, className)}>
      <svg viewBox="0 9 120 136" className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid meet">
        <Defs ids={ids} />
        <circle cx={60} cy={82} r={58} fill={`url(#${ids.glow})`} opacity={bare ? 0.5 : 0.6} />
        <ellipse cx={60} cy={136} rx={30 * s} ry={4.2} filter={`url(#${ids.blur})`} style={{ fill: v('shadow') }} />
        <g transform={`translate(60 136) scale(${s}) translate(-60 -136)`}>
          <Shape ids={ids} size={product.size} detail={detail} />
        </g>
      </svg>
    </div>
  )
}
