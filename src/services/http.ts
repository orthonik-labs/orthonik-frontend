/**
 * Real backend adapter: NOT WRITTEN YET, on purpose. The request and response
 * DTOs are unknown, so every call fails loudly instead of guessing.
 * Replace one method at a time using `api` from ../lib/api.
 */
import { ApiError } from '../lib/errors'
import type { Services } from './contract'

const notIntegrated = async (): Promise<never> => {
  throw new ApiError('NOT_INTEGRATED')
}

export const httpServices: Services = {
  auth: { register: notIntegrated, login: notIntegrated, restore: async () => null, logout: notIntegrated },
  wallets: { list: notIntegrated, get: notIntegrated, create: notIntegrated },
  money: { topUp: notIntegrated, withdraw: notIntegrated, transfer: notIntegrated },
  limits: { list: notIntegrated },
  transactions: { list: notIntegrated },
  statements: { download: notIntegrated },
}
