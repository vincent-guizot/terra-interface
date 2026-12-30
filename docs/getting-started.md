# Local setup and verification

## Prerequisites

Use a maintained Node.js version supported by the installed Vite and Prisma versions, npm with workspace support, and PostgreSQL 17 (default local port `1000`). Run commands from the repository root.

```sh
npm install
npm run prisma:generate --prefix applications/core
```

The root `package-lock.json` resolves both npm workspaces (`applications/console` and `applications/core`).

See [configuration](configuration.md) for environment variable defaults and Neon → Local fallback rules.

Copy `applications/console/.env.example` to `applications/console/.env` and `applications/core/.env.example` to `applications/core/.env`. Keep real credentials outside version control.

## Database configuration

Core prioritizes valid `NEON_DIRECT_URL` / `NEON_DATABASE_URL` when configured, and automatically falls back to local PostgreSQL 17 on **`localhost:1000`** (`terra_interface`) when cloud URLs are empty.

Start local PostgreSQL on port `1000`. For Docker Compose, set `DATABASE_URL` in `applications/core/.env.docker.local` to use `db:1000/terra_interface` and set `DB_SSL=false`. Run `docker compose up -d --build` for the API and Redis.

Initialize the database, push/apply schema, and seed canonical homestead + 5 default user accounts:

```sh
npm run db:setup
```

Or run individual steps:

```sh
npm run db:create
npm run db:migrate
npm run db:seed
```

See [Core database and seeding](../applications/core/docs/database-and-seeding.md). Do not run demo seeding against production data.

## Run the applications

Use separate terminals:

```sh
npm run dev:core
npm run dev:console
```

- **Core API**: `http://localhost:4000/api/v1`
- **Swagger UI**: `http://localhost:4000/api/docs` (OpenAPI JSON: `/api/docs.json`)
- **Console UI**: `http://localhost:5045`

The server verifies database connectivity before listening. `GET /api/health` returns HTTP `200` (healthy) or `503` (degraded) inside the standardized 6-key response envelope.

## Checks

```sh
npm audit
npm run lint
npm run build:console
npm run build:core
npm run test:console
npm run test:core
```
