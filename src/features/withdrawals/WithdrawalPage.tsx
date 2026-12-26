import { services } from '../../services'
import { MoneyPage } from '../money/MoneyForm'

export const WithdrawalPage = () => (
  <MoneyPage key="withdrawal" title="Withdraw" text="Move money out to a simulated bank account." verb="Withdrawal"
    note="The bank is simulated. The amount leaves your wallet, but no real bank receives money."
    send={({ walletId, amount }, key) => services.money.withdraw({ walletId, amount }, key)} />
)
