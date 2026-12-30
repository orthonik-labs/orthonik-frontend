import { api, refreshSession, setAccessToken, withSessionLock, type TokenResponse } from '../lib/api'
import { ApiError } from '../lib/errors'
import type { User } from '../types'
import type { Services } from './contract'

/** Mirrors the backend UserResponse. */
interface UserDto {
  id: string
  email: string
  fullName: string
  role: 'USER' | 'MERCHANT' | 'ADMIN'
  status: 'ACTIVE' | 'FROZEN' | 'CLOSED'
  createdAt: string
}

async function currentUser(): Promise<User> {
  const { data } = await api.get<UserDto>('/auth/me')
  return { id: data.id, fullName: data.fullName, email: data.email }
}

export const httpAuth: Services['auth'] = {
  register: async ({ fullName, email, password }) => {
    await api.post<UserDto>('/auth/register', { fullName, email, password })
  },

  login: async ({ email, password }) => {
    const { data } = await api.post<TokenResponse>('/auth/login', { email, password })
    setAccessToken(data.accessToken)
    return currentUser()
  },

  restore: async () => {
    try {
      await refreshSession()
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) return null
      throw error
    }
    return currentUser()
  },

  logout: async () => {
    await withSessionLock(() => api.post('/auth/logout'))
    setAccessToken(null)
  },
}