import { MoneyMovementPage } from '@/features/money/components/MoneyMovementForm';

// No bank fields: the backend README documents none. See BACKEND_INTEGRATION.md.
export function WithdrawalPage() {
  return <MoneyMovementPage endpoint="/withdrawals" type="WITHDRAWAL" title="Withdraw" action="Withdrawal" intro="Withdraw to a simulated bank account. No real money moves." />;
}
