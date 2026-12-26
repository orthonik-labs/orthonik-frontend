# Orthonik — Frontend

A wallet and money management web app with BDT and USD wallets, transfers, limits and statements.

> **Portfolio project.** The payment provider and bank are simulated, and no real money moves. The app currently runs on mock data saved in your browser; the Spring Boot backend is not connected yet.

![Landing page](docs/screenshots/landing.png)

| Dashboard | Transfer review |
|---|---|
| ![Dashboard](docs/screenshots/dashboard.png) | ![Transfer review](docs/screenshots/transfer-review.png) |

## Features

- Separate BDT and USD wallets; currencies are never added together
- Top up, withdraw and send money, with a review step before anything is submitted
- Transaction history with filters and pagination
- Per-transaction and daily limits, showing what is left today
- CSV and PDF statement downloads (marked as demo files)
- Responsive layout, keyboard support and reduced-motion support

## Engineering highlights

| Problem | Solution |
|---|---|
| A retry could move money twice | One `Idempotency-Key` per operation, reused when the outcome is unknown |
| A double click could submit twice | Submissions are locked while a request is in flight |
| Floating point errors with money | Amounts stay decimal strings; `BigInt` does the maths |
| Stale balances after a payment | No optimistic updates; data is refetched |
| Swapping mock data for a real API | Pages depend on one service contract with replaceable adapters |

An Axios client with single-flight token refresh is written for the backend, but has not yet been run against it.

## Tech stack

React, TypeScript, Vite, Tailwind CSS, React Router, TanStack Query, React Hook Form, Zod, Axios

## Getting started

Requires Node 20.19+ or 22.12+.

```bash
npm install
npm run dev
```

Open http://localhost:5173 and log in with the demo account:

| Email | Password |
|---|---|
| `demo@orthonik.test` | `DemoPass123` |

Do not enter a real password; demo accounts are stored in your browser without secure hashing.

To see a safe retry, open **Settings → Lose the next payment response**, make a top-up, then press **Retry**.

### Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Type check and build for production |
| `npm run preview` | Serve the production build |
| `npm test` | Run the unit tests |

### Environment variables

Optional. Copy `.env.example` to `.env`.

| Variable | Default | Purpose |
|---|---|---|
| `VITE_DATA_SOURCE` | `mock` | `mock` or `api` (`api` is not implemented yet) |
| `VITE_API_BASE_URL` | `http://localhost:8080/api/v1` | Backend URL |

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

## Documentation

- [Page and file map](PAGE_FILE_MAP.md): where to change each page
- [Backend integration](BACKEND_INTEGRATION.md): assumed API contracts and steps to connect

## Author

**Chatok Junior** · [GitHub](https://github.com/chatok-jnr) · [LinkedIn](https://linkedin.com/in/chatok-junior)