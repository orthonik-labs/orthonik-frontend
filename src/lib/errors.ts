export class ApiError extends Error {
  constructor(public code: string, message = code, public status?: number) {
    super(message)
    this.name = 'ApiError'
  }
}

/**
 * Verified against backend code: VALIDATION_FAILED, MALFORMED_REQUEST,
 * INVALID_CREDENTIALS, EMAIL_ALREADY_EXISTS, PASSWORD_TOO_LONG, UNAUTHORIZED,
 * FORBIDDEN, RESOURCE_BUSY and the wallet and transaction module codes. INSUFFICIENT_FUNDS and DAILY_LIMIT_EXCEEDED come
 * from the README. The rest are frontend-only or still used by the mock.
 */
const MESSAGES: Record<string, string> = {
  INSUFFICIENT_FUNDS: 'This wallet does not have enough money for that amount.',
  DAILY_LIMIT_EXCEEDED: 'This would go over your daily limit. Check Transaction Limits for what is left.',
  PER_TRANSACTION_LIMIT_EXCEEDED: 'This is more than the limit for a single transaction.',
  INVALID_CREDENTIALS: 'The email or password is not correct.',
  EMAIL_ALREADY_EXISTS: 'An account with this email already exists.',
  EMAIL_TAKEN: 'An account with this email already exists.',
  PASSWORD_TOO_LONG: 'This password is too long. Please use a shorter one.',
  VALIDATION_FAILED: 'Some details are not valid. Check the form and try again.',
  VALIDATION_ERROR: 'Some details are not valid. Check the form and try again.',
  MALFORMED_REQUEST: 'The request could not be read. Check the form and try again.',
  UNAUTHORIZED: 'Please log in to continue.',
  FORBIDDEN: 'You do not have permission to do this.',
  RESOURCE_BUSY: 'This is busy right now. Please try again.',
  WALLET_EXISTS: 'You already have a wallet in this currency.',
  WALLET_ALREADY_EXISTS: 'You already have a wallet in this currency.',
  WALLET_NOT_ACTIVE: 'This wallet\'s status does not allow this action.',
  SAME_WALLET_TRANSFER: 'You cannot send money to the same wallet.',
  UNSUPPORTED_CURRENCY: 'This currency is not supported.',
  WALLET_NOT_FOUND: 'We could not find that wallet.',
  RECIPIENT_NOT_FOUND: 'No wallet matches that recipient ID.',
  CURRENCY_MISMATCH: 'The recipient wallet uses a different currency.',
  SAME_WALLET: 'You cannot send money to the same wallet.',
  IDEMPOTENCY_KEY_REUSED: 'This request key was already used for different details. Start again.',
  REQUEST_IN_PROGRESS: 'This request is still being processed. Wait a moment, then retry.',
  INVALID_IDEMPOTENCY_KEY: 'The request could not be sent. Start again.',
  RECIPIENT_NOT_ACTIVE: 'The recipient cannot receive money right now.',
  USER_NOT_ACTIVE: 'Your account is not active.',
  STATEMENT_TOO_LARGE: 'Too many transactions for a PDF. Choose a shorter period or use CSV.',
  IDEMPOTENCY_CONFLICT: 'This request key was already used for different details. Start again.',
  SESSION_EXPIRED: 'Your session has ended. Please log in again.',
  NETWORK_ERROR: 'We could not reach the server. Check your connection and try again.',
  SERVER_ERROR: 'Something went wrong on the server. Please try again shortly.',
  NOT_INTEGRATED: 'This part is not connected to the backend yet.',
}

export function errorMessage(error: unknown): string {
  const code = error instanceof ApiError ? error.code : ''
  return MESSAGES[code] ?? 'Something went wrong. Please try again.'
}

/** True when a retry must reuse the same idempotency key. */
export const isRetryable = (error: unknown) =>
  !(error instanceof ApiError) || ['NETWORK_ERROR', 'SERVER_ERROR', 'RESOURCE_BUSY', 'REQUEST_IN_PROGRESS'].includes(error.code)