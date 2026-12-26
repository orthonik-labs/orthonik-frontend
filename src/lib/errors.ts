export class ApiError extends Error {
  constructor(public code: string, message = code, public status?: number) {
    super(message)
    this.name = 'ApiError'
  }
}

/**
 * Only INSUFFICIENT_FUNDS and DAILY_LIMIT_EXCEEDED are named in the backend
 * README. Every other code here is a placeholder used by the mock.
 */
const MESSAGES: Record<string, string> = {
  INSUFFICIENT_FUNDS: 'This wallet does not have enough money for that amount.',
  DAILY_LIMIT_EXCEEDED: 'This would go over your daily limit. Check Transaction Limits for what is left.',
  PER_TRANSACTION_LIMIT_EXCEEDED: 'This is more than the limit for a single transaction.',
  INVALID_CREDENTIALS: 'The email or password is not correct.',
  EMAIL_TAKEN: 'An account with this email already exists.',
  WALLET_EXISTS: 'You already have a wallet in this currency.',
  WALLET_NOT_FOUND: 'We could not find that wallet.',
  RECIPIENT_NOT_FOUND: 'No wallet matches that recipient ID.',
  CURRENCY_MISMATCH: 'The recipient wallet uses a different currency.',
  SAME_WALLET: 'You cannot send money to the same wallet.',
  IDEMPOTENCY_CONFLICT: 'This request key was already used for different details. Start again.',
  SESSION_EXPIRED: 'Your session has ended. Please log in again.',
  NETWORK_ERROR: 'We could not reach the server. Check your connection and try again.',
  SERVER_ERROR: 'Something went wrong on the server. Please try again shortly.',
  VALIDATION_ERROR: 'Some details are not valid. Check the form and try again.',
  NOT_INTEGRATED: 'The real backend is not connected yet. Set VITE_DATA_SOURCE=mock to use demo data.',
}

export function errorMessage(error: unknown): string {
  const code = error instanceof ApiError ? error.code : ''
  return MESSAGES[code] ?? 'Something went wrong. Please try again.'
}

/** True when the outcome is unknown, so a retry must reuse the same idempotency key. */
export const isRetryable = (error: unknown) =>
  !(error instanceof ApiError) || error.code === 'NETWORK_ERROR' || error.code === 'SERVER_ERROR'
