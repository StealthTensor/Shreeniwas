import { Banknote, Car, Plane, Smartphone, type LucideIcon } from 'lucide-react'
import type { Rank } from '@/types/domain'

const REWARD_ICON: Record<Rank['reward']['kind'], LucideIcon> = {
  cash: Banknote,
  gadget: Smartphone,
  trip: Plane,
  vehicle: Car,
}

export function RewardIcon({ kind, className }: { kind: Rank['reward']['kind']; className?: string }) {
  const Icon = REWARD_ICON[kind]
  return <Icon className={className} strokeWidth={1.75} aria-hidden />
}
