# Page → file map

Paths are under `src/`. Route table: `app/router.tsx`. Data always flows: page → hook (or `AuthProvider`) → `services` (typed by `services/contract.ts`) → `services/http.ts` (real backend) or `services/mock/service.ts` (demo data). `VITE_DATA_SOURCE` picks which: `api` or `mock`. Types are in `types/index.ts`. Styles are in `styles/globals.css` plus Tailwind classes in each file.

Request and response details are in `BACKEND_INTEGRATION.md`.

| Route | Page component | Main / shared components | Hooks | Service calls | Types |
|---|---|---|---|---|---|
| `/` | `features/landing/LandingPage.tsx` | `FeatureCards`, `DashboardPreview`, `DemoDialog`, `Logo`, `Button`, `Dialog` | `useAuth` | none | none |
| `/login` | `features/auth/AuthPages.tsx` `LoginPage` | `AuthLayout`, `TextInput`, `AlertBanner` | `useAuth` | `auth.login` | `LoginInput`, `User` |
| `/register` | same file `RegisterPage` | same | React Hook Form | `auth.register` | `RegisterInput` |
| `/dashboard` | `features/dashboard/DashboardPage.tsx` | `BalanceCard`, `TransactionList`, `DailyLimitIndicator`, `MoneyAmount`, `BankArt` | `useWallets`, `useTransactions`, `useLimits` | `wallets.list`, `transactions.list`, `limits.list` | `Wallet`, `Transaction`, `Limit` |
| `/wallets` | `features/wallets/WalletsPage.tsx` | `WalletGrid`, `WalletCard`, `AddWalletCard` | `useWallets`, `useCreateWallet` (`wallets/hooks.ts`) | `wallets.list`, `wallets.create` | `Wallet`, `Currency` |
| `/wallets/:id` | `features/wallets/WalletDetailPage.tsx` | `TransactionList`, `MoneyAmount` | `useWallet`, `useQuery` | `wallets.get`, `transactions.list` | `Wallet`, `Transaction` |
| `/transfers` | `features/transfers/TransferPage.tsx` | `features/money/MoneyForm.tsx` | `useIdempotentMutation`, `useWallets` | `money.transfer` | `TransferInput` |
| `/top-ups` | `features/top-ups/TopUpPage.tsx` | `MoneyForm` | same | `money.topUp` | `AmountInput` |
| `/withdrawals` | `features/withdrawals/WithdrawalPage.tsx` | `MoneyForm` | same | `money.withdraw` | `AmountInput` |
| `/transactions` | `features/transactions/TransactionsPage.tsx` | `Table` (same file), `TransactionList` on mobile | `useTransactions` | `transactions.list` | `TransactionFilters`, `Page` |
| `/limits` | `features/limits/LimitsPage.tsx` | `DailyLimitIndicator` | `useLimits` | `limits.list` | `Limit` |
| `/statements` | `features/statements/StatementsPage.tsx` | `Select`, `TextInput`, `Button` | `useMutation` | `statements.download` | `StatementInput`, `FileResult` |
| `/settings` | `features/settings/SettingsPage.tsx` | `Dialog`, `Button` | `useAuth` | none (demo controls in mock mode only) | `User` |

Every signed-in page is wrapped by `components/layout/AppLayout.tsx` (sidebar, header, `PageHeader`). `features/auth/AuthProvider.tsx` also calls `auth.restore` on load and `auth.logout`.

## Service layer

| File | Purpose |
|---|---|
| `services/http.ts` | Combines the backend adapters |
| `services/auth.http.ts` | `auth` |
| `services/wallet.http.ts` | `wallets` |
| `services/transaction.http.ts` | `money`, `limits`, `transactions`, `statements` |
| `lib/api.ts` | Axios client, access token, refresh, error mapping |

## Where to change things

| Change | File |
|---|---|
| Colour palette, fonts, radii | `styles/globals.css`, `@theme` block |
| Font files loaded | `main.tsx` imports |
| Button styles | `styles/globals.css` `.btn*`; variants in `components/ui/index.tsx` |
| Card styles | `styles/globals.css` `.card*` |
| Sidebar links | `components/layout/AppLayout.tsx` `NAV_GROUPS` (and `PAGE_NAMES` for the breadcrumb) |
| Feature card text, colour, art | `features/landing/FeatureCards.tsx` `FEATURES`, `Art` |
| Hover expansion | `styles/globals.css` `.feature-card`: `flex-grow: 1.25` (about 18% wider), 300ms |
| Logo | `components/layout/Brand.tsx` and `public/favicon.svg` |
| Building illustration | `Brand.tsx` `BankArt` |
| Error messages and retry rules | `lib/errors.ts` |
| Money formatting | `lib/money.ts` |
| Session and token refresh | `lib/api.ts` |
| API base URL, data source | `.env` |
| Dev proxy | `vite.config.ts` |
| Demo data and demo limits | `services/mock/db.ts` |
| Real limits | backend `application.yml`, `app.limits` |

## Common tasks

**Add a page:** create `features/<name>/<Name>Page.tsx`; add the route in `app/router.tsx`; add it to `NAV_GROUPS` and `PAGE_NAMES`.

**Add an endpoint:** add the method to `services/contract.ts`; implement it in the matching `*.http.ts` file and in `services/mock/service.ts`; add types in `types/index.ts`; map backend DTOs inside the adapter; add a hook in the feature folder. TypeScript reports any adapter you miss.

**Add a currency:** in the frontend, update `CURRENCIES` in `types/index.ts`, `SYMBOL` in `lib/money.ts`, `LIMITS` in `mock/db.ts`, and check wallet card colours. In the backend, update `WalletCurrency` and `app.limits`, and add a system wallet for the currency.

**Change one money form only:** its page file sets the text. Changes in `MoneyForm.tsx` affect all three.