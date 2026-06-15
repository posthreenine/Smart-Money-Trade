---
name: Smart Money Platform Architecture
description: Key non-obvious decisions for the Smart Money AI Trading Platform build
---

# Auth
- JWT stored in `localStorage` key `smartmoney_token`
- `lib/api-client-react/src/custom-fetch.ts` reads it and injects `Authorization: Bearer` header on every request
- Do NOT use `setAuthTokenGetter` — the token injection is already hardcoded in custom-fetch.ts for this web app
- JWT_SECRET falls back to `SESSION_SECRET` env var (already set in Replit Secrets)

# Gemini Vision
- Uses `@google/genai` SDK with model `gemini-2.0-flash`
- Chart image is read from disk, base64-encoded, sent as `inlineData` in the content part
- Response is parsed with a regex `/{[\s\S]*}/` to extract JSON from the raw text
- Requires `GEMINI_API_KEY` in environment secrets — not set by default, user must add it
- If no setup is found, Gemini returns `setupFound: false` — never generate fake signals

# Admin Seed
- Admin user: `admin@smartmoney.local` / `Admin123!`
- bcrypt hash (cost 12): `$2b$12$lxQroVggguTqfLLhTnjsLuZOcOm/RfCRPSf2zVPd/S3nCPWlyR2Uu`
- Seeded via `executeSql` in code_execution sandbox (not via a seed script)

# File uploads
- Stored at `artifacts/api-server/uploads/` (created at runtime if missing)
- Served as static files at `/api/uploads/<filename>`
- Path resolution: uses `process.cwd()` relative to api-server root, walks up 2 levels to workspace root

# Statistics
- Computed in-memory from journal_entries table; no dedicated stats table
- Pair breakdown via `GET /api/statistics/pair-breakdown`

**Why:** Contract-first (OpenAPI → Orval) keeps frontend and backend in sync automatically; any new endpoint needs a spec entry + codegen run before the hook is available.
