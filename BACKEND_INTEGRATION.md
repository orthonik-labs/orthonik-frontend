# Backend Integration

**Status: nothing here has been run against the real backend.** Only the backend README was available. Endpoints, methods, the idempotency requirement and the filter names (date, type, status, currency) come from it. Every field name and payload shape below is an assumption.

## Overview and configuration

Spring Boot 4 modular monolith, PostgreSQL, double-entry ledger. All routes are under `/api/v1`.

```env
VITE_API_BASE_URL=http://localhost:8080/api/v1
VITE_DEMO_MODE=false
```

Best first step: run the backend, export its OpenAPI document from Springdoc (Swagger UI), and compare it with this file.

## Endpoints

Auth column: `Bearer` = `Authorization: Bearer <access token>`; `Cookie` = refresh cookie.

| Method | Path | Purpose | Auth | Extra header | Assumed request | Assumed response |
|---|---|---|---|---|---|---|
| POST | `/auth/register` | Register | none | | `{fullName,email,password}` | ignored |
| POST | `/auth/login` | Login, sets cookie | none | | `{email,password}` | `{accessToken}` |
| POST | `/auth/refresh` | Rotate tokens | Cookie | | none | `{accessToken}` |
| POST | `/auth/logout` | End session | Cookie/Bearer | | none | ignored |
| GET | `/auth/me` | Current user | Bearer | | | `User` |
| POST | `/wallets` | Open wallet | Bearer | | `{currency}` | `Wallet` |
| GET | `/wallets` | List | Bearer | | `?page&size` | page of `Wallet` |
| GET | `/wallets/{id}` | One wallet | Bearer | | | `Wallet` |
| POST | `/top-ups` | Top up | Bearer | `Idempotency-Key` | `{currency,amount}` | `Transaction` |
| POST | `/withdrawals` | Withdraw | Bearer | `Idempotency-Key` | `{currency,amount}` | `Transaction` |
| POST | `/transfers` | Transfer | Bearer | `Idempotency-Key` | `{currency,amount,recipientEmail}` | `Transaction` |
| GET | `/limits` | Limits | Bearer | | | `Limit[]` |
| GET | `/transactions` | History | Bearer | | `?page&size&from&to&type&status&currency` | page of `Transaction` |
| GET | `/statements` | Statement file | Bearer | | `?currency&from&to&format` | file |

`GET /transactions/{id}` is not built in the backend and is not called.

## Types and DTO mapping

DTOs are used directly as the frontend types in `src/types/index.ts`, except pages.

```ts
User        { id, email, fullName, status? }
Wallet      { id, currency, balance, status?, createdAt? }
Transaction { id, type, status, direction, currency, amount, counterparty?, createdAt }
Limit       { currency, type, perTransactionLimit, dailyLimit, used, remaining }
```

Amounts are JSON strings (documented). `currency`: `BDT|USD` (documented). Assumed enums: `type` = `TOP_UP|WITHDRAWAL|TRANSFER`, `status` = `COMPLETED|PENDING|FAILED`, `direction` = `CREDIT|DEBIT`.

## Pagination

Assumed: 0-based `page` and `size`; response `{content, page, totalPages, totalElements}`. Spring's default `Page` uses `number` instead of `page`, so check this. Mapping is in `features/transactions/api.ts`; wallets read `content` only.

## Errors

The README says there is one JSON format with a stable code, for example `INSUFFICIENT_FUNDS` or `DAILY_LIMIT_EXCEEDED`, and a lock timeout returns 409. Assumed body: `{code, message, fieldErrors?}`. Parsing and friendly messages are in `lib/api-error.ts`. `TRANSACTION_LIMIT_EXCEEDED` and other codes used by demo mode are invented.

## Authentication lifecycle

1. Login returns an access token (kept in memory) and sets the HttpOnly refresh cookie.
2. On page load the app calls `/auth/refresh`, then `/auth/me`.
3. On a 401, one shared refresh runs (serialised across tabs), then the request is retried once.
4. If refresh is rejected, the session is cleared and the user is sent to `/login`. A network failure does not sign the user out.
5. Refresh tokens rotate and reuse revokes the session, which is why refreshes are serialised.

The backend access token lives 15 minutes and cannot be revoked early.

## Idempotency-Key

A UUID (or random hex) is created per logical operation: endpoint, currency, amount and recipient. It is reused for the 401 replay and manual retries, and dropped only after success. Keys are kept in memory, so a reload forgets them. Mutations are never retried automatically. After any result, wallets, transactions and limits are refetched.

The frontend assumes the operation completes in the response (`status` is shown as returned).

## Statement downloads

Assumed: `format=CSV|PDF`, ISO dates (`yyyy-MM-dd`), binary body, filename in `Content-Disposition`. JSON errors are decoded from the blob. Code: `features/statements/api.ts`. Documented backend limits: PDF capped at 5,000 rows, non-Latin characters print as `?`.

## CORS and cookies

- Allow the exact origin (`http://localhost:5173`), never `*`, with `Access-Control-Allow-Credentials: true`.
- Allow headers `Authorization`, `Content-Type`, `Idempotency-Key`; methods `GET, POST, OPTIONS`; let preflight through Spring Security.
- Expose `Content-Disposition`.
- Cookie: `HttpOnly`; `Secure` and `SameSite` must suit the deployment. Across different sites it needs `SameSite=None; Secure`, plus a CSRF review. Use the host name `localhost` on both sides, not a mix with `127.0.0.1`.

## Module and query mapping

| Module | Hook / function | Query key |
|---|---|---|
| `features/auth/api.ts` | `authApi` | none |
| `features/wallets/api.ts` | `useWallets`, `useWallet`, `useOpenWallet` | `['wallets']`, `['wallets', id]` |
| `features/transactions/api.ts` | `useTransactions` | `['transactions', filters]` |
| `features/limits/api.ts` | `useLimits` | `['limits']` |
| `features/money/useMoneyMovement.ts` | `useMoneyMovement` | mutation |
| `features/statements/api.ts` | `downloadStatement` | mutation |

## Status

| Endpoint | Implemented in UI | Connected to backend | Tested against backend | Needs verification |
|---|---|---|---|---|
| register, login, refresh, logout, me | Yes | No | No | Yes |
| wallets (open, list, view) | Yes | No | No | Yes |
| top-ups, withdrawals, transfers | Yes | No | No | Yes |
| limits, transactions, statements | Yes | No | No | Yes |
| transactions/{id} | Not implemented | No | No | Not in backend |

Demo mode was tested in a browser; that says nothing about the backend.

## Verify before connecting

1. Register, login and refresh bodies; password rules.
2. How a transfer identifies the recipient (email, user ID or wallet ID).
3. Whether money requests take `currency` or `walletId`; whether withdrawals require bank fields; whether a description is supported.
4. All response fields, enum values and how history expresses direction and counterparty.
5. Pagination shape for wallets and transactions.
6. Limits response shape.
7. Error body, field errors and codes.
8. Statement parameter names, date semantics and time zone.
9. CORS, cookie attributes and whether refresh or logout require CSRF protection.

## Known backend limitations

Mock payment source and bank; no reversals, refunds or fees; no password reset, email verification or login rate limiting; MERCHANT and ADMIN roles unused; top-ups and withdrawals in one currency contend on one system wallet row.
