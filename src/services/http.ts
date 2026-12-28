/**
 * Real backend adapter. Integrated module by module: auth is done,
 * everything else still fails loudly instead of guessing.
 */
import { ApiError } from '../lib/errors'
import { httpAuth } from './auth.http'
import type { Services } from './contract'

const notIntegrated = async (): Promise<never> => {
  throw new ApiError('NOT_INTEGRATED')
}

export const httpServices: Services = {
  auth: httpAuth,
  wallets: { list: notIntegrated, get: notIntegrated, create: notIntegrated },
  money: { topUp: notIntegrated, withdraw: notIntegrated, transfer: notIntegrated },
  limits: { list: notIntegrated },
  transactions: { list: notIntegrated },
  statements: { download: notIntegrated },
}