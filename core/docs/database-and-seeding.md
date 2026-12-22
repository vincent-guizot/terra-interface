# Database and demo seeders

## Connection

src/prisma/prisma.service.js exports the shared Prisma client and databaseUrl. DATABASE_URL takes precedence; PGHOST, PGPORT, PGDATABASE, PGUSER and PGPASSWORD provide the fallback. The default fallback port is 1000; Docker Compose uses 5432. Never publish real connection strings in logs, docs or PRs.

From the repository root:

```sh
npm run prisma:generate --workspace terra-core
npm run prisma:migrate --workspace terra-core
npm run db:test --workspace terra-core
```

migrate dev is a development command for authoring schema changes.

## Initial migration and existing databases

For an empty database, set DATABASE_URL and run the following from core/:

```sh
npx prisma migrate deploy --schema prisma/schema.prisma
```

The initial migration creates the schema only. Demo seeding remains optional and separate.

For an existing database previously initialized with db push, compare the live schema with the initial migration before doing anything to its migration history. If they match, review and record the initial migration as applied with prisma migrate resolve --applied 20261124000000_initial_schema. If they differ, reconcile the differences first. Back up existing data before a rollout.

## Fixture layout

- prisma/data/: one JSON fixture per model.
- prisma/seeders/tables/: one seeder per Prisma delegate.
- registry.js: explicit dependency order for all 39 tables.
- seed-table.js: identity, reference resolution, record creation/reuse.
- run-seeders.js: validation and transactional orchestration.
- seed.js: CLI entry point.

The demo dataset contains 84 records. Each fixture record has a key, demo: true, data, and optionally match. References use {"$ref":{"table":"zone","key":"Z-01"}} and resolve against records already seeded. Metadata fields are not inserted as model columns. NotificationRead has an empty fixture so demo seeding never marks notifications as read.

```sh
npm run prisma:seed:check --workspace terra-core
npm run test:seeders --workspace terra-core
```

The check validates model coverage, required scalar fields, types, enum/date values and reference order without writing to a database. Tests use a simulated database, including reruns and transaction rollback.

## Explicit demo insertion

```sh
npm run prisma:seed --workspace terra-core
```

The npm command supplies --demo; direct CLI invocation requires that flag to write. The runner validates first, then executes all table seeders within a transaction with a 60-second timeout. It creates missing records and reuses records matched by match or deterministic ID; it does not overwrite edited records or reset existing balances. Matching depends on the fixture's natural-key criteria, so review match changes before rerunning.

There is no automatic removal or production-data conversion step. Demo records must not be treated as observed transactions or telemetry. Check the destination database before invoking db:setup as well, because that script performs initialization and demo seeding.
