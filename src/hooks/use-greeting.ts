export type DayPart = 'morning' | 'afternoon' | 'evening'

export function dayPart(now: Date = new Date()): DayPart {
  const h = now.getHours()
  if (h < 12) return 'morning'
  if (h < 17) return 'afternoon'
  return 'evening'
}
