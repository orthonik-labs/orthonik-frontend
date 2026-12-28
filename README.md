# Orthonik — Frontend

A wallet and money management web app with BDT and USD wallets, transfers, limits and statements. It runs against the Orthonik Spring Boot backend, or on its own with demo data.

> **Portfolio project.** The payment provider and bank are simulated, and no real money moves.

## Features

- Registration, login and sessions that survive a page reload
- Separate BDT and USD wallets; currencies are never added together
- Top up, withdraw and send money, with a review step before anything is submitted
- Transaction history with filters and pagination
- Per-transaction and daily limits, showing what is left today
- CSV and PDF statement downloads
- Responsive layout, keyboard support and reduced-motion support

## Engineering highlights

| Problem | Solution |
|---|---|
| A retry could move money twice | One `Idempotency-Key` per operation, reused when the outcome is unknown |
| A double click could submit twice | Submissions are locked while a request is in flight |
| Floating point errors with money | Amounts stay decimal strings, never floating point |
| Stale balances after a payment | No optimistic updates; data is refetched |
| Parallel requests or tabs reusing a refresh token | Single-flight refresh, plus a lock shared across tabs |
| Access token theft from browser storage | The token is kept in memory only; the refresh token is an HttpOnly cookie |
| Backend and frontend shapes differ | Adapters map backend responses behind one service contract |

## Tech stack

React, TypeScript, Vite, Tailwind CSS, React Router, TanStack Query, React Hook Form, Zod, Axios

## Getting started

Requires Node 20.19+ or 22.12+.

```bash
npm install
```

### With the backend

1. Start the Orthonik backend on `http://localhost:8080` (see its README).
2. Copy `.env.example` to `.env` and set:
   ```
   VITE_DATA_SOURCE=api
   VITE_API_BASE_URL=http://localhost:8080/api/v1
   ```
3. Run `npm run dev`, open http://localhost:5173 and register an account.

Use `localhost`, not `127.0.0.1`: the backend allows only `http://localhost:5173` by default.

### Demo mode (no backend)

Run `npm run dev` without a `.env` file, or with `VITE_DATA_SOURCE=mock`, and log in with:

| Email | Password |
|---|---|
| `demo@orthonik.test` | `DemoPass123` |

Do not enter a real password; demo accounts are stored in your browser without secure hashing.

To see a safe retry, open **Settings → Lose the next payment response**, make a top-up, then press **Retry**.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Type check and build for production |
| `npm run preview` | Serve the production build |
| `npm test` | Run the unit tests |

## Environment variables

| Variable | Default | Purpose |
|---|---|---|
| `VITE_DATA_SOURCE` | `mock` | `mock` for demo data, `api` for the backend |
| `VITE_API_BASE_URL` | `/api/v1` | Backend URL. The default goes through the Vite dev proxy |

## Project structure

```text
src/
├── app/          routes
├── components/   shared UI, layout and finance components
├── features/     one folder per page area
├── lib/          money, errors, API client
├── services/     service contract, mock and HTTP adapters
├── styles/       design tokens
└── types/        shared types
```

## Known limitations

- Wallet screens do not show frozen or closed status.
- Transaction history does not show who the other person was.
- The idempotency key is held in memory. After a reload during an unknown outcome, check history before sending again.

## Documentation

- [Page and file map](PAGE_FILE_MAP.md): where to change each page
- [Backend integration](BACKEND_INTEGRATION.md): endpoints, mappings, sessions and errors

## Author

**Chatok Junior** · [GitHub](https://github.com/chatok-jnr) · [LinkedIn](https://linkedin.com/in/chatok-junior)