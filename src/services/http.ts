/**
 * Real backend adapter. Integrated module by module: auth and wallets are done,
 * everything else still fails loudly instead of guessing.
 */
import { ApiError } from '../lib/errors'
import { httpAuth } from './auth.http'
import type { Services } from './contract'
import { httpWallets } from './wallet.http'

const notIntegrated = async (): Promise<never> => {
  throw new ApiError('NOT_INTEGRATED')
}

export const httpServices: Services = {
  auth: httpAuth,
  wallets: httpWallets,
  money: { topUp: notIntegrated, withdraw: notIntegrated, transfer: notIntegrated },
  limits: { list: notIntegrated },
  transactions: { list: notIntegrated },
  statements: { download: notIntegrated },
}