/**
 * Axios client for the real backend. Not used in mock mode.
 * The access token lives in memory only; the refresh token is an HttpOnly
 * cookie that JavaScript never reads.
 */
import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { ApiError } from './errors'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api/v1',
  withCredentials: true,
  timeout: 15_000,
})

let accessToken: string | null = null
export const setAccessToken = (token: string | null) => { accessToken = token }

/**
 * The adapter supplies `refresh` because the response field that carries the
 * access token is not documented yet.
 */
let refresh: (() => Promise<string>) | null = null
let onSessionLost: () => void = () => {}
export function configureSession(options: { refresh: () => Promise<string>; onSessionLost: () => void }) {
  refresh = options.refresh
  onSessionLost = options.onSessionLost
}

// Single flight: concurrent 401s share one refresh, because tokens rotate.
let refreshing: Promise<string> | null = null
function refreshOnce(run: () => Promise<string>) {
  refreshing ??= run().finally(() => { refreshing = null })
  return refreshing
}

api.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`
  return config
})

type Retriable = InternalAxiosRequestConfig & { retried?: boolean }

api.interceptors.response.use(undefined, async (error: AxiosError<{ code?: string }>) => {
  const config = error.config as Retriable | undefined
  const status = error.response?.status
  const isAuthCall = /\/auth\/(login|register|refresh|logout)/.test(config?.url ?? '')

  if (status === 401 && config && !config.retried && !isAuthCall && refresh) {
    config.retried = true // retry once; headers (incl. Idempotency-Key) are kept
    try {
      setAccessToken(await refreshOnce(refresh))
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
  const fallback = status && status >= 500 ? 'SERVER_ERROR' : 'UNKNOWN'
  throw new ApiError(error.response.data?.code ?? fallback, undefined, status)
})

export const idempotencyHeader = (key: string) => ({ headers: { 'Idempotency-Key': key } })
