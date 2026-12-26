import { describe, expect, it } from 'vitest';
import { completeOperation, keyFor } from './idempotency';
import { formatAmount, fromUnits, isValidAmount, toUnits } from './money';

describe('money', () => {
  it('adds without floating point error', () => {
    expect(fromUnits(toUnits('0.1') + toUnits('0.2'))).toBe('0.3000');
  });
  it('formats without rounding', () => {
    expect(formatAmount('1234567.8900')).toBe('1,234,567.89');
    expect(formatAmount('0.0001')).toBe('0.0001');
    expect(formatAmount('999999999999999.9999')).toBe('999,999,999,999,999.9999');
  });
  it('rejects bad input', () => {
    for (const bad of ['', '0', '-1', '1.23456', '1e3', '1,000']) expect(isValidAmount(bad)).toBe(false);
  });
});

describe('idempotency keys', () => {
  it('keeps a key until the operation succeeds', () => {
    const first = keyFor('a');
    expect(keyFor('a')).toBe(first);
    completeOperation('a');
    expect(keyFor('a')).not.toBe(first);
  });
});
