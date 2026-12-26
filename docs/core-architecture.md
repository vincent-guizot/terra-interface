# Core architecture

Core is an Express JavaScript ES-module modular backend using Prisma and PostgreSQL.

```text
applications/core/
  src/
    app.js
    server.js
    routes/
      index.js
      v1/index.js
    observability/
      health.controller.js
      observability.controller.js
      observability.router.js
    modules/
      <domain>/
        <domain>.router.js
        <domain>.controller.js
        <domain>.service.js
        <domain>.repository.js   (where Prisma queries are isolated)
        <domain>.validator.js    (where payload validation is isolated)
    constants/
    common/
      errors/
      events/
    config/
    docs/
    middlewares/
    prisma/prisma.service.js
    utils/
      response.js
      ecological-calculator.js
  prisma/
    schema.prisma
    migrations/
    data/
    seeders/
      tables/
      registry.js
      run-seeders.js
      seed-table.js
      seed.js
  scripts/
  tests/
  docs/
```

## Request flow

`app.js` configures Helmet, CORS, JSON parsing, logging and API rate limiting, then mounts routes and the final not-found/error handlers. `server.js` owns listening. `routes/v1/index.js` mounts domain routers exclusively without importing controllers directly. Each domain module delegates from router to controller to service (and repository/validator where present).

The actual mount is /api/v1 in routes/index.js. API_PREFIX exists in environment configuration but does not currently change that mount. Do not assume setting it relocates the API.

## Contracts and validation

src/utils/response.js formats successful and failed REST responses. DTO classes and TypeScript decorators are no longer required by this runtime. JavaScript alone does not validate incoming data: current validation lives in individual handlers/services and must be checked per endpoint. The JSON Schema describes the response envelope, not all domain input/output payloads.

JWT Bearer authentication (`/api/v1/auth/*`), ADMIN-only observability guards (`/api/monitoring`, `/api/activities`), and Swagger UI (`/api/docs` & `/api/docs.json`) are mounted. See [API contracts](api-contracts.md) and [Core response contract](../applications/core/docs/api-response-contract.md).

## State and events

The Prisma singleton resolves DATABASE_URL or local PG variables. Domain services may also use canonical fixtures and in-memory fallbacks. The resource service currently serves constant-backed data rather than a persisted resource-flow ledger. The event bus and listeners execute in this Node process and do not provide durable delivery.

Keep domain constants in src/constants/, and keep reference fixtures distinct from actual persisted transaction state. Per-table JSON seeders are explicit demo tooling; they are not production initialization data.

## Operations and checks

See [Core setup](../applications/core/docs/README.md), [database and seeding](../applications/core/docs/database-and-seeding.md), and [testing and troubleshooting](../applications/core/docs/testing-and-operations.md). The build script checks source syntax/imports and does not compile TypeScript.
