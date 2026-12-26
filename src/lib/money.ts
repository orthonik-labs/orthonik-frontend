/**
 * Decimal-safe money helpers. Amounts are strings on the wire (NUMERIC(19,4)),
 * and BigInt units of 1/10000 when compared or added. No floating point.
 */
const SCALE = 4;
const PATTERN = /^-?\d{1,15}(\.\d{1,4})?$/;

export function isValidAmount(value: string): boolean {
  return PATTERN.test(value) && !value.startsWith('-') && toUnits(value) > 0n;
}

export function toUnits(value: string): bigint {
  if (!PATTERN.test(value)) throw new Error('Invalid decimal amount');
  const negative = value.startsWith('-');
  const [whole = '0', fraction = ''] = value.replace('-', '').split('.');
  const units = BigInt(whole) * 10n ** BigInt(SCALE) + BigInt(fraction.padEnd(SCALE, '0'));
  return negative ? -units : units;
}

export function fromUnits(units: bigint): string {
  const sign = units < 0n ? '-' : '';
  const digits = (units < 0n ? -units : units).toString().padStart(SCALE + 1, '0');
  return `${sign}${digits.slice(0, -SCALE)}.${digits.slice(-SCALE)}`;
}

/** Groups thousands and shows 2 to 4 decimals. Never rounds. */
export function formatAmount(value: string): string {
  if (!PATTERN.test(value)) return value;
  const [whole = '0', fraction = ''] = fromUnits(toUnits(value)).split('.');
  const trimmed = fraction.replace(/0+$/, '').padEnd(2, '0');
  return `${whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}.${trimmed}`;
}

/** Whole percentage of part/total for progress bars only, clamped to 0..100. */
export function percentOf(part: string, total: string): number {
  const t = toUnits(total);
  if (t <= 0n) return 0;
  const p = (toUnits(part) * 100n) / t;
  return Number(p < 0n ? 0n : p > 100n ? 100n : p);
}
