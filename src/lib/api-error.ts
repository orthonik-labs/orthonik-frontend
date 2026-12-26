import { isAxiosError } from 'axios';

/** ASSUMED error body: { code, message, fieldErrors? }. Adjust parsing here only. */
interface ErrorBody {
  code?: string;
  message?: string;
  fieldErrors?: Record<string, string>;
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly code: string,
    readonly status?: number,
    readonly fieldErrors: Record<string, string> = {},
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

const MESSAGES: Record<string, string> = {
  INSUFFICIENT_FUNDS: 'Your wallet does not have enough balance for this amount.',
  DAILY_LIMIT_EXCEEDED: 'This amount is above what is left of today’s limit.',
  TRANSACTION_LIMIT_EXCEEDED: 'This amount is above the per-transaction limit.',
  NETWORK_ERROR: 'The server could not be reached. Check your connection and the backend URL.',
};

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  if (!isAxiosError<ErrorBody>(error)) return new ApiError('Something went wrong.', 'UNKNOWN');
  const { response } = error;
  if (!response) return new ApiError(MESSAGES.NETWORK_ERROR!, 'NETWORK_ERROR');
  const code = response.data?.code ?? `HTTP_${response.status}`;
  const fallback =
    response.status >= 500
      ? 'The server had a problem. Please try again.'
      : response.status === 401
        ? 'Your session has expired. Please sign in again.'
        : 'The request could not be completed.';
  return new ApiError(
    MESSAGES[code] ?? response.data?.message ?? fallback,
    code,
    response.status,
    response.data?.fieldErrors,
  );
}
