# Environment and configuration

Run commands from the repository root unless a section says otherwise. Copy the checked-in `.env.example` files; do not copy secrets into documentation or commit real `.env` files.

## Core (`applications/core`)

`applications/core/src/config/env.js` loads `.env.local`, `.env.<NODE_ENV>`, and `.env` relative to `applications/core/` (and `.env.test` when `NODE_ENV=test`).

| Variable | Default | Effect |
| --- | --- | --- |
| `NODE_ENV` | `development` | Runtime mode; in `test`, `NEON_*` URLs are never read |
| `PORT` | `4000` | HTTP listener port |
| `NEON_DIRECT_URL` / `NEON_DATABASE_URL` | Empty | Preferred Neon PostgreSQL URL (auto-enables SSL & skips local `db:create`) |
| `DIRECT_URL` / `DATABASE_URL` | Empty | Secondary PostgreSQL URL |
| `PGHOST` | `localhost` | Local PostgreSQL 17 fallback host |
| `PGPORT` | `1000` | Local PostgreSQL 17 fallback port (matches `docker-compose.yml` host port `1000`) |
| `PGDATABASE` | `terra_interface` | Local fallback database name |
| `PGUSER` | `postgres` | Local fallback username |
| `PGPASSWORD` | `admin` | Local fallback password |
| `CORS_ORIGIN` | `http://localhost:5173,http://localhost:3000` | Comma-separated allowed browser origins |
| `JWT_SECRET` / `JWT_REFRESH_SECRET` | Local dev default | Signing secrets for access and refresh JWTs |
| `SWAGGER_ENABLED` | `true` | Enables `/api/docs` and `/api/docs.json` |
| `AI_ENABLED` / `AI_PROVIDER` / `AI_MODEL` / `*_API_KEY` / `OLLAMA_*` | `false` / Empty | Optional LLM provider configuration for Tia Assistant |

Prisma CLI commands read `DATABASE_URL` from the environment; `npm run db:setup` resolves the Neon → Local URL automatically and passes it to child Prisma commands.

## Console (`applications/console`)

Vite reads `applications/console/.env` and mode-specific environment files. Variables exposed through `VITE_` are embedded in browser code and must never contain secrets.

| Setting | Current use |
| --- | --- |
| `VITE_API_BASE_URL` | Primary API base URL (default `http://localhost:4000/api/v1`) |
| `VITE_API_URL` | Compatibility alias used when `VITE_API_BASE_URL` is absent |
| `VITE_DEMO_MODE` | Set to `true` to enable demo mode in the shared API client |
| `VITE_HOMESTEAD_ID` | Homestead identifier metadata |
| `VITE_APP_TITLE` | Application title metadata |
| `VITE_AI_ENABLED` | Optional AI UI toggle (`false` by default) |

## Ports and proxy

`applications/console/vite.config.js` configures the dev server on port `3000` and proxies `/api` to `http://localhost:4000`. The proxy is a development feature and is not included in `applications/console/dist/`. Production hosting should route API traffic or configure `VITE_API_BASE_URL`. See [deployment](deployment.md).
