/**
 * Axios client for the real backend. Not used in mock mode.
 * The access token lives in memory only; the refresh token is an HttpOnly
 * cookie that JavaScript never reads.
 */
import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { ApiError } from './errors'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '/api/v1',
  withCredentials: true,
  timeout: 15_000,
})

/** Body of both /auth/login and /auth/refresh. */
export interface TokenResponse { accessToken: string; tokenType: string; expiresIn: number }

let accessToken: string | null = null
export const setAccessToken = (token: string | null) => { accessToken = token }

let onSessionLost: () => void = () => {}
export const setSessionLostHandler = (handler: () => void) => { onSessionLost = handler }

/**
 * Runs one cookie-changing call at a time across all tabs. The backend revokes
 * the whole session if an already-used refresh token is sent again.
 */
export async function withSessionLock<T>(run: () => Promise<T>): Promise<T> {
  if (!navigator.locks) return run()
  return await navigator.locks.request('orthonik-session', run)
}

// Single flight: concurrent callers in this tab share one refresh.
let refreshing: Promise<void> | null = null
export function refreshSession(): Promise<void> {
  refreshing ??= withSessionLock(async () => {
    const { data } = await api.post<TokenResponse>('/auth/refresh')
    setAccessToken(data.accessToken)
  }).finally(() => { refreshing = null })
  return refreshing
}

api.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`
  return config
})

type Retriable = InternalAxiosRequestConfig & { retried?: boolean }

api.interceptors.response.use(undefined, async (error: AxiosError<{ code?: string; message?: string }>) => {
  const config = error.config as Retriable | undefined
  const status = error.response?.status
  const isAuthCall = /\/auth\/(login|register|refresh|logout)/.test(config?.url ?? '')

  if (status === 401 && config && !config.retried && !isAuthCall) {
    config.retried = true // retry once; headers (incl. Idempotency-Key) are kept
    try {
      await refreshSession()
    } catch (refreshError) {
      // A dropped connection is not a logout: keep the session and let the user retry.
      if (refreshError instanceof ApiError && ['NETWORK_ERROR', 'SERVER_ERROR'].includes(refreshError.code)) throw refreshError
      setAccessToken(null)
      onSessionLost()
      throw new ApiError('SESSION_EXPIRED', undefined, 401)
    }
    return api(config)
  }

  if (!error.response) throw new ApiError('NETWORK_ERROR')
  // File downloads ask for a blob, so their JSON errors arrive as a blob too.
  let body: unknown = error.response.data
  if (body instanceof Blob) {
    try { body = JSON.parse(await body.text()) } catch { body = undefined }
  }
  const data = body as { code?: string; message?: string } | undefined
  // The backend sends INTERNAL_ERROR on 500. Every 5xx must stay retryable.
  const code = status && status >= 500 ? 'SERVER_ERROR' : (data?.code ?? 'UNKNOWN')
  throw new ApiError(code, data?.message, status)
})

export const idempotencyHeader = (key: string) => ({ headers: { 'Idempotency-Key': key } })