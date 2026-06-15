# Smart Money AI Trading Platform

A full-stack AI-powered trading analysis platform using Smart Money Concepts (SMC) and ICT methodology, with Google Gemini Vision for chart analysis.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string
- Required env: `GEMINI_API_KEY` — Google Gemini API key (for chart analysis)
- Optional env: `JWT_SECRET` — defaults to `SESSION_SECRET`

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- AI: Google Gemini 2.0 Flash Vision (`@google/genai`)
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)
- Frontend: React + Vite + Tailwind CSS + shadcn/ui
- Charts: Recharts

## Where things live

- `lib/db/` — Drizzle schema (users, analyses, journal_entries, watchlist)
- `lib/api-spec/` — OpenAPI spec (`openapi.yaml`) — source of truth for API contracts
- `lib/api-client-react/src/generated/` — auto-generated React Query hooks and Zod schemas
- `artifacts/api-server/src/routes/` — Express route handlers
- `artifacts/api-server/uploads/` — uploaded chart images
- `artifacts/smart-money/src/pages/` — frontend pages (login, register, dashboard, analyzer, journal, statistics, watchlist, settings)

## Architecture decisions

- Contract-first API: OpenAPI spec → Orval codegen → typed React Query hooks used in frontend
- JWT auth stored in `localStorage` under key `smartmoney_token`; injected into every API call via `custom-fetch.ts`
- Gemini Vision analysis: chart image uploaded via multipart form, base64-encoded and sent to Gemini 2.0 Flash with a structured SMC/ICT prompt; result parsed as JSON
- All uploads stored at `artifacts/api-server/uploads/`, served as static files at `/api/uploads/`
- Statistics computed in-memory from journal entries; no dedicated stats table

## Product

- **Analyzer**: Upload a chart screenshot → Gemini Vision returns SMC/ICT analysis (BOS, CHoCH, OBs, FVGs, entries, SL/TP, R:R, confidence score)
- **Journal**: Log trades with entry/SL/TP/direction/result/P&L; edit and delete entries
- **Statistics**: Win rate, average R:R, profit factor, total P&L, per-pair breakdown chart
- **Watchlist**: Monitor pairs with optional alert prices and notes
- **Dashboard**: Overview of recent analyses and trade ledger

## Default credentials

- Email: `admin@smartmoney.local`
- Password: `Admin123!`

## User preferences

- Dark terminal aesthetic with electric teal (#00B3B3) primary color
- Monospace font throughout, uppercase tracking, no border-radius (square corners)
- TradingView-inspired dark UI

## Gotchas

- Set `GEMINI_API_KEY` in Replit Secrets before using the Analyzer page
- The OpenAPI spec title must not be changed — it controls generated filenames
- Run `pnpm --filter @workspace/api-spec run codegen` after any OpenAPI spec changes
- `pnpm --filter @workspace/db run push` to apply schema changes to the dev DB

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
