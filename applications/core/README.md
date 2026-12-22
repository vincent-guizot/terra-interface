# Terra Interface Core (`applications/core`)

Express 4 (ESM) + Prisma 5 + PostgreSQL 17 backend for Terra Interface Home OS.

## Key Features
- **Standardized 6-Key Envelope**: `{ success, message, data, meta, error, requestId }` + `X-Request-Id` header tracing.
- **Neon → Local Fallback**: Prioritizes valid `NEON_DIRECT_URL` / `NEON_DATABASE_URL`, automatically falling back to local PostgreSQL 17 on `localhost:1000`.
- **JWT Auth & RBAC**: `/api/v1/auth/{login,refresh,logout,me}` with 5 seeded default accounts (password `123`).
- **Observability**: `/api/health`, `/api/version`, `/api/public`, plus ADMIN-only `/api/monitoring` and `/api/activities`.
- **OpenAPI 3.0.3 Swagger**: Interactive UI at `/api/docs` and JSON schema at `/api/docs.json`.

## Scripts

```sh
npm run db:create      # Ensure local PostgreSQL database exists (auto-skipped for Neon)
npm run db:setup       # Create DB, generate Prisma client, push schema, and run seeders
npm run db:migrate     # Apply Prisma migrations (prisma migrate deploy)
npm run db:seed        # Run idempotent demo & default user seeders
npm run dev            # Start Express server with nodemon on port 4000
npm run lint           # Verify ESM syntax & imports across source files
npm test               # Run invariants, seeder, HTTP contract, auth & Swagger tests
```
