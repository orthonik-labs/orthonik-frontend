/** Real backend adapter, one file per backend module. */
import { httpAuth } from './auth.http'
import type { Services } from './contract'
import { httpLimits, httpMoney, httpStatements, httpTransactions } from './transaction.http'
import { httpWallets } from './wallet.http'

export const httpServices: Services = {
  auth: httpAuth,
  wallets: httpWallets,
  money: httpMoney,
  limits: httpLimits,
  transactions: httpTransactions,
  statements: httpStatements,
}