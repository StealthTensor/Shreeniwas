import type { LanguageCode } from '@/i18n/languages'

const LOCALE: Record<LanguageCode, string> = {
  en: 'en-IN',
  hi: 'hi-IN',
  mr: 'mr-IN',
  te: 'te-IN',
  ta: 'ta-IN',
}

/** Always Latin digits — money must read identically in every language. */
export function intlLocale(lng: string): string {
  const base = LOCALE[(lng as LanguageCode) ?? 'en'] ?? 'en-IN'
  return `${base}-u-nu-latn`
}

const inr0 = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
const inr2 = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})
const num = new Intl.NumberFormat('en-IN')
const compact = new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 })

export function formatINR(value: number, opts: { decimals?: boolean } = {}): string {
  return (opts.decimals ? inr2 : inr0).format(value)
}

export function formatCompactINR(value: number): string {
  return `₹${compact.format(value)}`
}

export function formatNumber(value: number): string {
  return num.format(value)
}

export function formatCompact(value: number): string {
  return compact.format(value)
}

export function formatPercent(value: number, digits = 0): string {
  const sign = value > 0 ? '+' : ''
  return `${sign}${value.toFixed(digits)}%`
}

export function formatDate(iso: string, lng: string, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }): string {
  return new Intl.DateTimeFormat(intlLocale(lng), opts).format(new Date(iso))
}

export function formatTime(iso: string, lng: string): string {
  return new Intl.DateTimeFormat(intlLocale(lng), { hour: 'numeric', minute: '2-digit' }).format(new Date(iso))
}

export function formatRelative(iso: string, lng: string, now: Date = new Date()): string {
  const rtf = new Intl.RelativeTimeFormat(intlLocale(lng), { numeric: 'auto' })
  const diffSec = Math.round((new Date(iso).getTime() - now.getTime()) / 1000)
  const abs = Math.abs(diffSec)
  if (abs < 60) return rtf.format(diffSec, 'second')
  if (abs < 3600) return rtf.format(Math.round(diffSec / 60), 'minute')
  if (abs < 86400) return rtf.format(Math.round(diffSec / 3600), 'hour')
  if (abs < 86400 * 7) return rtf.format(Math.round(diffSec / 86400), 'day')
  return formatDate(iso, lng)
}

/** Day bucket label for grouped lists: Today / Yesterday / 12 Nov. */
export function dayKey(iso: string): string {
  const d = new Date(iso)
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
}

export function maskDigits(value: string, visible = 4): string {
  return `•••• ${value.slice(-visible)}`
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/)
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : '')).toUpperCase()
}

/** 0.02 → "2", 0.085 → "8.5" — a rate as a percent number, without the % sign. */
export function ratePercent(rate: number): string {
  return String(Math.round(rate * 1000) / 10)
}
