import { services } from '../../services'
import { MoneyPage } from '../money/MoneyForm'

export const TransferPage = () => (
  <MoneyPage key="transfer" title="Send Money" text="Transfer to another Orthonik wallet of the same currency." verb="Transfer" withRecipient
    note="Check the wallet ID carefully. Transfers cannot be reversed."
    send={(input, key) => services.money.transfer(input, key)} />
)
