import { encode } from 'uqr'

interface QrProps {
  value: string
  size?: number
  className?: string
}

/** QR rendered as one SVG path from the module matrix — no innerHTML. */
export function Qr({ value, size = 132, className }: QrProps) {
  const { data, size: n } = encode(value, { ecc: 'M', border: 1 })
  let d = ''
  data.forEach((row, y) =>
    row.forEach((on, x) => {
      if (on) d += `M${x},${y}h1v1h-1z`
    }),
  )
  return (
    <svg viewBox={`0 0 ${n} ${n}`} width={size} height={size} className={className} shapeRendering="crispEdges" role="img" aria-label="QR code">
      <path d={d} fill="currentColor" />
    </svg>
  )
}
