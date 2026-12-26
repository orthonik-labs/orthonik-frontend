import { services } from '../../services'
import { MoneyPage } from '../money/MoneyForm'

export const TopUpPage = () => (
  <MoneyPage key="top-up" title="Top Up" text="Add money to a wallet from a simulated payment provider." verb="Top-up"
    note="The payment provider is simulated. No card or bank account is charged."
    send={({ walletId, amount }, key) => services.money.topUp({ walletId, amount }, key)} />
)
