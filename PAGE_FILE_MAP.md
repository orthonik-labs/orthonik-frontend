# Page File Map

Find the files to share or edit for a change. All paths are under `src/`. `@/` in imports means `src/`.

## Shared by every signed-in page

`main.tsx`, `app/router.tsx`, `components/layout/{AppLayout,AppSidebar,AppHeader,PageHeader}.tsx`, `features/auth/guards.tsx`, `lib/api-client.ts`, `lib/api-error.ts`, `lib/query-client.ts`, `types/index.ts`, `demo/demo-adapter.ts` (demo mode).

Styling is Tailwind classes in each component, with theme tokens and the `money`, `eyebrow`, `control` and `panel` utilities in `styles/globals.css`.

Shorthand below: **Feedback** = `components/ui/Feedback.tsx` (loading, empty, error states).

## Login and Register

- Routes: `/login`, `/register`
- Pages: `features/auth/pages/{LoginPage,RegisterPage}.tsx` (Zod schemas inside)
- Components: `features/auth/components/AuthShell.tsx` (also `PasswordInput`)
- State and hooks: `features/auth/AuthProvider.tsx` (`useAuth`), `guards.tsx`
- API: `features/auth/api.ts` (`authApi`)
- Types: `User` in `types/index.ts`; `Credentials`, `Registration` in `api.ts`
- Shared: `ui/Button`, `ui/Field`, Feedback, `AppSidebar` (`Brand`)
- Also: `lib/api-client.ts` for tokens and refresh

## Dashboard

- Route: `/dashboard`
- Page: `features/dashboard/pages/DashboardPage.tsx`
- Components: `features/dashboard/components/BalanceOverview.tsx`
- Hooks/API: `useWallets` (`features/wallets/api.ts`), `useTransactions` (`features/transactions/api.ts`), `useLimits` (`features/limits/api.ts`)
- Types: `Wallet`, `Transaction`, `Limit`
- Shared: `finance/{TransactionList,TransactionStatus,MoneyAmount,LimitMeter}`, `features/wallets/components/OpenWalletActions.tsx`, `ui/Button`, Feedback

## My Wallets

- Route: `/wallets`
- Page: `features/wallets/pages/WalletsPage.tsx`
- Components: `features/wallets/components/{WalletCard,OpenWalletActions}.tsx`
- Hooks/API: `useWallets`, `useOpenWallet` in `features/wallets/api.ts`
- Types: `Wallet`, `Currency`, `CURRENCIES`
- Shared: `finance/MoneyAmount`, Feedback

## Wallet details

- Route: `/wallets/:id`
- Page: `features/wallets/pages/WalletDetailPage.tsx`
- Hooks/API: `useWallet` (`features/wallets/api.ts`), `useTransactions`
- Shared: `finance/{TransactionList,MoneyAmount}`, `CURRENCY_NAMES` from `WalletCard.tsx`, Feedback

## Send Money, Top Up, Withdraw

One shared flow. Each page file only passes settings to it.

| Page | Route | File |
|---|---|---|
| Send Money | `/transfers` | `features/transfers/pages/TransfersPage.tsx` |
| Top Up | `/top-ups` | `features/top-ups/pages/TopUpPage.tsx` |
| Withdraw | `/withdrawals` | `features/withdrawals/pages/WithdrawalPage.tsx` |

- Components: `features/money/components/{MoneyMovementForm,ReviewDialog,ResultPanel}.tsx`
- Hook/API: `features/money/useMoneyMovement.ts`
- Schema: `features/money/schema.ts`
- Also: `lib/idempotency.ts`, `lib/money.ts`, `useWallets`, `useLimits`
- Shared: `finance/{MoneyAmount,LimitMeter,TransactionStatus}`, `ui/{Button,Field,Dialog}`, Feedback
- A change to one flow only: prefer a prop on `MoneyFlow` over editing shared behaviour.

## Transactions

- Route: `/transactions`
- Page: `features/transactions/pages/TransactionsPage.tsx` (filters kept in the URL)
- Components: `features/transactions/components/TransactionFilters.tsx`
- Hook/API: `features/transactions/api.ts`
- Types: `Transaction`, `TransactionType`, `TransactionStatus`, `Page`
- Shared: `finance/TransactionList` (rows and details dialog), `lib/format.ts`, `ui/{Button,Field,Dialog}`, Feedback

## Transaction Limits

- Route: `/limits`
- Page: `features/limits/pages/LimitsPage.tsx`
- Hook/API: `features/limits/api.ts`
- Types: `Limit`
- Shared: `finance/LimitMeter`, `lib/money.ts` (`percentOf`), Feedback

## Statements

- Route: `/statements`
- Page: `features/statements/pages/StatementsPage.tsx` (form schema inside)
- API: `features/statements/api.ts` (download and blob errors)
- Shared: `ui/{Button,Field}`, Feedback

## Settings

- Route: `/settings`
- Page: `features/settings/pages/SettingsPage.tsx`
- State: `useAuth`
- Also: `resetDemoData` in `demo/demo-adapter.ts`, `lib/idempotency.ts`

## Not found

Defined in `app/router.tsx`.

## Common modification guide

| Change | Files |
|---|---|
| Sidebar | `components/layout/AppSidebar.tsx`; width also in `AppLayout.tsx` (`w-62`, `pl-62`) |
| Header and page titles | `components/layout/AppHeader.tsx` |
| Logo | `assets/logo*.svg`, `../public/favicon.svg`, `Brand` in `components/layout/AppSidebar.tsx` |
| Colour palette | `styles/globals.css`; `index.html` (theme colour); logo SVGs |
| Typography | `styles/globals.css`, font link in `index.html` |
| Buttons | `components/ui/Button.tsx` |
| Inputs | `control` utility in `styles/globals.css`, `components/ui/Field.tsx` |
| Wallet card | `features/wallets/components/WalletCard.tsx`; dashboard balances are in `BalanceOverview.tsx` |
| Transaction table | `components/finance/TransactionList.tsx` |
| Amount formatting | `lib/money.ts`, `components/finance/MoneyAmount.tsx` |
| Error messages | `lib/api-error.ts` |
| Add a page | new `features/<name>/pages/`, `app/router.tsx`, `AppSidebar.tsx`, `AppHeader.tsx` titles |
| API base URL | `.env` (`VITE_API_BASE_URL`), `lib/config.ts` |
| Authentication | `lib/api-client.ts`, `features/auth/{AuthProvider.tsx,api.ts,guards.tsx}` |

## Instructions for AI assistants

Give the assistant this file, the files listed for the page, and any shared file being changed or relied on. For API work also give `BACKEND_INTEGRATION.md`. For example, for Transactions: this file, `features/transactions/*`, `finance/TransactionList.tsx` and `types/index.ts`.

Ask it to: change only what the task needs; keep amounts as strings and use `lib/money.ts`; keep the same idempotency key on retries; update this map when files move.
