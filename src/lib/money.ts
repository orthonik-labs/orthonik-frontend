/**
 * Exact decimal helpers matching the backend's NUMERIC(19,4). No floating point.
 * Values are BigInt "units" of 1/10000. In API mode the backend does all maths.
 */
import type { Currency } from '../types'

const SCALE = 10_000n
export const AMOUNT_PATTERN = /^\d{1,15}(\.\d{1,4})?$/
export const SYMBOL: Record<Currency, string> = { BDT: '৳', USD: '$' }

export function toUnits(value: string): bigint {
  const match = /^(-)?(\d+)(?:\.(\d{1,4}))?$/.exec(value)
  if (!match) throw new Error(`Not a decimal amount: ${value}`)
  const units = BigInt(match[2]!) * SCALE + BigInt((match[3] ?? '').padEnd(4, '0'))
  return match[1] ? -units : units
}

export function fromUnits(units: bigint): string {
  const abs = units < 0n ? -units : units
  return `${units < 0n ? '-' : ''}${abs / SCALE}.${(abs % SCALE).toString().padStart(4, '0')}`
}

/** Groups thousands, keeps at least 2 decimals and never rounds. */
export function formatMoney(value: string, currency: Currency): string {
  const [whole = '0', fraction = ''] = fromUnits(toUnits(value)).split('.')
  const negative = whole.startsWith('-')
  const grouped = whole.replace('-', '').replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  const decimals = fraction.replace(/0+$/, '').padEnd(2, '0')
  return `${negative ? '−' : ''}${SYMBOL[currency]}${grouped}.${decimals}`
}

/** For progress bars only, never for money. Returns 0–100. */
export function percentUsed(used: string, limit: string): number {
  const max = toUnits(limit)
  if (max <= 0n) return 0
  const pct = Number((toUnits(used) * 100n) / max)
  return Math.min(100, Math.max(0, pct))
}
