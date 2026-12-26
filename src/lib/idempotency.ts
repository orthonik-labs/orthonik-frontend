/**
 * One key per logical money operation. The same details keep the same key until
 * the operation succeeds, so a retry after a timeout cannot move money twice.
 * Kept in memory: a page reload forgets pending keys.
 */
const pending = new Map<string, string>();

function newKey(): string {
  // randomUUID needs a secure context; getRandomValues works on plain http too.
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) =>
    b.toString(16).padStart(2, '0'),
  ).join('');
}

export function keyFor(operation: string): string {
  const existing = pending.get(operation);
  if (existing) return existing;
  const key = newKey();
  pending.set(operation, key);
  return key;
}

export function hasPending(operation: string): boolean {
  return pending.has(operation);
}

export function completeOperation(operation: string): void {
  pending.delete(operation);
}

export function clearOperations(): void {
  pending.clear();
}
