import axios, { isAxiosError, type InternalAxiosRequestConfig } from 'axios';
import { demoAdapter } from '@/demo/demo-adapter';
import { API_BASE_URL, DEMO_MODE } from './config';

/** The access token lives in memory only. The refresh token is an HttpOnly cookie. */
let accessToken: string | null = null;
let onSessionExpired: () => void = () => {};
let refreshing: Promise<string> | null = null;

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

export function setSessionExpiredHandler(handler: () => void): void {
  onSessionExpired = handler;
}

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 15_000,
  ...(DEMO_MODE ? { adapter: demoAdapter } : {}),
});

async function requestNewToken(): Promise<string> {
  // ASSUMED response: { accessToken }
  const { data } = await api.post<{ accessToken: string }>('/auth/refresh');
  accessToken = data.accessToken;
  return data.accessToken;
}

/**
 * One refresh at a time. The backend rotates refresh tokens and revokes the
 * session on reuse, so the Web Lock also serialises refreshes across tabs.
 */
export function refreshAccessToken(): Promise<string> {
  refreshing ??= (
    'locks' in navigator
      ? navigator.locks.request('orthonik-refresh', requestNewToken)
      : requestNewToken()
  ).finally(() => {
    refreshing = null;
  }) as Promise<string>;
  return refreshing;
}

api.interceptors.request.use((config) => {
  if (accessToken) config.headers.set('Authorization', `Bearer ${accessToken}`);
  return config;
});

type Retriable = InternalAxiosRequestConfig & { retried?: boolean };
const NO_REFRESH = ['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout'];

api.interceptors.response.use(undefined, async (error: unknown) => {
  if (!isAxiosError(error) || error.response?.status !== 401) throw error;
  const config = error.config as Retriable | undefined;
  if (!config || config.retried || NO_REFRESH.includes(config.url ?? '')) throw error;

  config.retried = true;
  try {
    await refreshAccessToken();
  } catch (refreshError) {
    // Only a rejected refresh ends the session; a network blip does not.
    if (isAxiosError(refreshError) && refreshError.response) {
      accessToken = null;
      onSessionExpired();
    }
    throw error;
  }
  // Same config, so the same Idempotency-Key header is replayed.
  return api(config);
});
