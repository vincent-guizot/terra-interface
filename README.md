# Terra Interface

Personal Home Operating System for managing homestead production, resource flows, inventory, and live microgrid telemetry. Vincent's Farm is the canonical 300 m² design used by the reference data and demo fixtures.

## Stack and Structure

The repository is an npm workspace with two JavaScript applications under `applications/`:

```text
terra-interface/
  applications/
    console/            # React 18 + Vite 5 + React Router v6 + Redux Toolkit + React Query + Tailwind v4 + MUI
      src/
        app/            # Providers, Redux store & slices
        routes/         # createBrowserRouter configuration
        constants/      # Shared app & pagination constants
        components/     # Shared UI primitives, layouts, isometric map & Tia AI assistant
        features/       # Domain pages and operational drawers
        data/           # Reference data and options by domain
        helpers/        # Pure domain helpers
        hooks/          # Custom data & telemetry hooks
        services/       # Unified API client (api.js / apiClient.js) & domain services
        styles/         # Global Tailwind stylesheets
      tests/
    core/               # Express 4 (ESM) + Prisma 5 + PostgreSQL 17 + RxJS SSE + Swagger OpenAPI 3.0.3
      src/
        app.js          # Configured Express application (Swagger, X-Request-Id, Helmet, CORS)
        server.js       # Database check and HTTP listener
        config/         # Env loader & Neon -> Local PostgreSQL 17 (localhost:1000) fallback
        docs/           # OpenAPI 3.0.3 spec builder (/api/docs & /api/docs.json)
        observability/  # /api/health, /api/version, /api/public, /api/monitoring, /api/activities
        routes/         # API v1 router mounting
        modules/        # Auth + 19 homestead domain modules
        constants/
        common/events/
        prisma/
        middlewares/
      prisma/
        schema.prisma   # 41 PostgreSQL models (UUID PKs)
        migrations/     # Prisma SQL migrations
        data/           # Per-table canonical JSON seed fixtures
        seeders/        # Transaction-safe idempotent table seeders
      scripts/          # db-create.js, init-db.js, test-db.js, check-source.js
      tests/
  docs/                 # Architecture, API contracts, ERD & static OpenAPI (docs/openapi.json)
  docker-compose.yml    # PostgreSQL 17 (host port 1000) & Redis 7
  package.json
```

## Database & Neon → Local Fallback

- **Cloud (Neon)**: Set `NEON_DIRECT_URL` or `NEON_DATABASE_URL` in `applications/core/.env` (SSL is automatically enabled and local database creation is skipped).
- **Local Fallback (PostgreSQL 17)**: When Neon/cloud URLs are empty or unset, the backend automatically falls back to local PostgreSQL 17 at **`localhost:1000`** (`PGDATABASE=terra_interface`, `ssl: false`).
- **Test Isolation**: When `NODE_ENV=test`, `NEON_*` variables are never used.

## Getting Started

From the repository root:

```sh
npm install
```

Copy `applications/console/.env.example` to `applications/console/.env` and `applications/core/.env.example` to `applications/core/.env`, then initialize PostgreSQL and seed canonical + default user data:

```sh
npm run db:setup
```

Run both applications in separate terminals:

```sh
npm run dev:core
npm run dev:console
```

- **Console**: `http://localhost:3000` (or Vite default `5173`)
- **Core API**: `http://localhost:4000/api/v1`
- **Swagger UI**: `http://localhost:4000/api/docs`
- **OpenAPI JSON**: `http://localhost:4000/api/docs.json` (static export: [docs/openapi.json](docs/openapi.json))

## Default Seed Accounts

All 5 default users are seeded idempotently with password **`123`**:

| Email | Role |
|---|---|
| `vincent@owner.com` | `ADMIN` |
| `admin@mail.com` | `ADMIN` |
| `tests@mail.com` | `ADMIN` |
| `dino@mail.com` | `MEMBER` |
| `dina@mail.com` | `MEMBER` |

## API Response Format & Observability

All REST JSON endpoints return a consistent 6-key envelope with `X-Request-Id` tracing:

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {},
  "meta": null,
  "error": null,
  "requestId": "9c3f1f6a-8c2d-4c87-a088-58cb85a31099"
}
```

- **Public**: `GET /api/health`, `GET /api/version`, `GET /api/public`
- **Admin (`Authorization: Bearer <token>`)**: `GET /api/monitoring`, `GET /api/activities`
- **Auth**: `POST /api/v1/auth/login`, `POST /api/v1/auth/refresh`, `POST /api/v1/auth/logout`, `GET /api/v1/auth/me`

## Verification & Checks

```sh
npm run lint
npm run build:core
npm run build:console
npm run test:console
npm run test:core
```

## Documentation

Start with [docs/README.md](docs/README.md):

- [Architecture overview](docs/architecture-overview.md)
- [Local setup](docs/getting-started.md) and [environment variables](docs/configuration.md)
- [API routes and contracts](docs/api-contracts.md) and [OpenAPI 3.0.3 JSON](docs/openapi.json)
- [Database reference](docs/database-erd.md)
- [Deployment](docs/deployment.md) and [contributing](docs/contributing.md)
- [Core documentation](applications/core/docs/README.md)

Developed by Vincent Guizot.
