# API contracts and mounted routes

The Express API mounts `/api/*` (observability & Swagger), `/api/v1/*` (Auth + 19 domain modules), interactive Swagger UI at `/api/docs`, and OpenAPI 3.0.3 JSON at `/api/docs.json` (static export: [openapi.json](openapi.json)).

## Response contract

See [the canonical response contract](../applications/core/docs/api-response-contract.md) and [JSON Schema](../applications/core/docs/api-response.schema.json). All REST JSON endpoints return a standardized 6-key envelope (`success`, `message`, `data`, `meta`, `error`, `requestId`) with `X-Request-Id` header tracing.

- **Success**: `{ success: true, message, data, meta, error: null, requestId }` (`meta.pagination` includes `page`, `limit`, `total`, `totalPages`, `hasNextPage`, `hasPrevPage` for paginated collections; `DELETE` returns HTTP `200` with `data: null`).
- **Error**: `{ success: false, message, data: null, meta: null, error: { code, details }, requestId }`.
- **Observability**: Public `GET /api/health`, `GET /api/version`, `GET /api/public`; Admin-only (Bearer JWT) `GET /api/monitoring` and `GET /api/activities`.
- **Auth**: `POST /api/v1/auth/login`, `POST /api/v1/auth/refresh`, `POST /api/v1/auth/logout`, `GET /api/v1/auth/me`.
- **Streams**: Telemetry SSE (`/api/v1/telemetry/stream`, `/api/v1/energy-water/stream`) returns `text/event-stream` snapshots.

## Domain routes

Paths below include their mount prefix. Read the linked router/controller/service for request fields, filters and side effects. The response schema does not validate those domain fields.

### /universal-batches

Source: [universal-batch.router.js](../applications/core/src/modules/universal-batch/universal-batch.router.js).

| Method | Path |
| --- | --- |
| GET | /api/v1/universal-batches |
| GET | /api/v1/universal-batches/:id |
| POST | /api/v1/universal-batches |
| PATCH | /api/v1/universal-batches/:id/transition |
| POST | /api/v1/universal-batches/:id/events |
| POST | /api/v1/universal-batches/:id/outputs |

### /spatial

Source: [spatial.router.js](../applications/core/src/modules/spatial/spatial.router.js).

| Method | Path |
| --- | --- |
| GET | /api/v1/spatial/zones |
| GET | /api/v1/spatial/zones/:code |
| GET | /api/v1/spatial/canonical |

### /events

Source: [events.router.js](../applications/core/src/common/events/events.router.js).

| Method | Path |
| --- | --- |
| GET | /api/v1/events/audit |
| GET | /api/v1/events/alerts |

### /homesteads

Source: [homesteads.router.js](../applications/core/src/modules/homesteads/homesteads.router.js).

| Method | Path |
| --- | --- |
| GET | /api/v1/homesteads/profile |
| GET | /api/v1/homesteads/status |
| GET | /api/v1/homesteads/autonomy |
| GET | /api/v1/homesteads |

### /zones

Source: [zones.router.js](../applications/core/src/modules/zones/zones.router.js).

| Method | Path |
| --- | --- |
| GET | /api/v1/zones/facilities |
| GET | /api/v1/zones/facilities/:id |
| GET | /api/v1/zones/buildings |
| GET | /api/v1/zones |

### /batches

Source: [batches.router.js](../applications/core/src/modules/batches/batches.router.js).

| Method | Path |
| --- | --- |
| GET | /api/v1/batches |
| GET | /api/v1/batches/:id |

### /catalog

Source: [catalog.router.js](../applications/core/src/modules/catalog/catalog.router.js).

| Method | Path |
| --- | --- |
| GET | /api/v1/catalog/units |
| GET | /api/v1/catalog/products |
| GET | /api/v1/catalog |
| POST | /api/v1/catalog/products |
| POST | /api/v1/catalog/units/convert |

### /production

Source: [production.router.js](../applications/core/src/modules/production/production.router.js).

| Method | Path |
| --- | --- |
| GET | /api/v1/production/summary |
| GET | /api/v1/production/categories |
| GET | /api/v1/production/categories/:id |
| GET | /api/v1/production |

### /cultivation

Source: [cultivation.router.js](../applications/core/src/modules/cultivation/cultivation.router.js).

| Method | Path |
| --- | --- |
| GET | /api/v1/cultivation/summary |
| GET | /api/v1/cultivation |
| GET | /api/v1/cultivation/microgreens/calibration |
| GET | /api/v1/cultivation/catalog |
| POST | /api/v1/cultivation/catalog |
| GET | /api/v1/cultivation/batches/active |
| POST | /api/v1/cultivation/nutrient-dosing |

### /livestock

Source: [livestock.router.js](../applications/core/src/modules/livestock/livestock.router.js).

| Method | Path |
| --- | --- |
| GET | /api/v1/livestock/summary |
| GET | /api/v1/livestock/animals |
| POST | /api/v1/livestock/egg-harvest |
| GET | /api/v1/livestock/egg-harvest/history |
| POST | /api/v1/livestock/feeding |
| POST | /api/v1/livestock/mortality |
| GET | /api/v1/livestock |

### /aquaculture

Source: [aquaculture.router.js](../applications/core/src/modules/aquaculture/aquaculture.router.js).

| Method | Path |
| --- | --- |
| GET | /api/v1/aquaculture/summary |
| GET | /api/v1/aquaculture/ponds |
| GET | /api/v1/aquaculture/water-quality |
| POST | /api/v1/aquaculture/water-test |
| POST | /api/v1/aquaculture/feeding |
| GET | /api/v1/aquaculture/feeding-logs |
| GET | /api/v1/aquaculture/aeration-schedule |
| GET | /api/v1/aquaculture |

### /circular

Source: [circular.router.js](../applications/core/src/modules/circular/circular.router.js).

| Method | Path |
| --- | --- |
| GET | /api/v1/circular/overview |
| GET | /api/v1/circular/bsf/trays |
| POST | /api/v1/circular/bsf/feed |
| POST | /api/v1/circular/bsf/harvest |
| GET | /api/v1/circular/compost/batches |
| GET | /api/v1/circular/compost/temperature-profile |
| GET | /api/v1/circular |
| GET | /api/v1/circular/compost/piles |
| POST | /api/v1/circular/compost/turn |
| POST | /api/v1/circular/compost/harvest |

### /inventory

Source: [inventory.router.js](../applications/core/src/modules/inventory/inventory.router.js).

| Method | Path |
| --- | --- |
| GET | /api/v1/inventory/summary |
| GET | /api/v1/inventory/items |
| POST | /api/v1/inventory/items |
| GET | /api/v1/inventory/items/:id |
| GET | /api/v1/inventory/locations |
| POST | /api/v1/inventory/movements |
| GET | /api/v1/inventory/movements |
| GET | /api/v1/inventory |

### /resources

Source: [resources.router.js](../applications/core/src/modules/resources/resources.router.js).

| Method | Path |
| --- | --- |
| GET | /api/v1/resources/overview |
| GET | /api/v1/resources/flows |
| GET | /api/v1/resources/flows/:id |
| GET | /api/v1/resources |

### /activities

Source: [activities.router.js](../applications/core/src/modules/activities/activities.router.js).

| Method | Path |
| --- | --- |
| GET | /api/v1/activities/summary |
| GET | /api/v1/activities/tasks |
| POST | /api/v1/activities/tasks |
| GET | /api/v1/activities/tasks/:id |
| PATCH | /api/v1/activities/tasks/:id/toggle |
| GET | /api/v1/activities |

### /intelligence

Source: [intelligence.router.js](../applications/core/src/modules/intelligence/intelligence.router.js).

| Method | Path |
| --- | --- |
| GET | /api/v1/intelligence/autonomy |
| GET | /api/v1/intelligence/recommendations |
| POST | /api/v1/intelligence/recommendations/:id/apply |
| POST | /api/v1/intelligence/recommendations/:id/dismiss |
| GET | /api/v1/intelligence/diagnose |
| GET | /api/v1/intelligence/rules |
| GET | /api/v1/intelligence |
| GET | /api/v1/intelligence/insights |
| POST | /api/v1/intelligence/insights/:id/apply |
| POST | /api/v1/intelligence/insights/:id/dismiss |
| POST | /api/v1/intelligence/diagnose |
| POST | /api/v1/intelligence/query |
| GET | /api/v1/intelligence/forecast |
| GET | /api/v1/intelligence/audit |

### /energy-water

Source: [energy-water.router.js](../applications/core/src/modules/energy-water/energy-water.router.js).

| Method | Path |
| --- | --- |
| GET | /api/v1/energy-water/live |
| GET | /api/v1/energy-water/historical |
| GET | /api/v1/energy-water/policy |
| PUT | /api/v1/energy-water/policy |
| GET | /api/v1/energy-water/dump-load |
| POST | /api/v1/energy-water/ingest |
| GET | /api/v1/energy-water/stream |
| GET | /api/v1/energy-water |
| GET | /api/v1/energy-water/gateway/status |
| POST | /api/v1/energy-water/gateway/ingest |
| GET | /api/v1/energy-water/telemetry/live |
| GET | /api/v1/energy-water/telemetry/history |
| POST | /api/v1/energy-water/telemetry/ingest |
| POST | /api/v1/energy-water/policy |
| GET | /api/v1/energy-water/dump-load/status |
| GET | /api/v1/energy-water/telemetry/stream |

### /dashboard

Source: [dashboard.router.js](../applications/core/src/modules/dashboard/dashboard.router.js).

| Method | Path | Behavior |
| --- | --- | --- |
| GET | /api/v1/dashboard/overview | Overview aggregation |
| GET | /api/v1/dashboard/map | Ecosystem map data |
| GET | /api/v1/dashboard/production | Production and harvest schedule |
| GET | /api/v1/dashboard/resources | Resource metrics |
| GET | /api/v1/dashboard/activities | Tasks and progress |
| POST | /api/v1/dashboard/activities/tasks | Create a task from title and time (HH:MM), returns 201 |
| PATCH | /api/v1/dashboard/activities/tasks/:id/toggle | Toggle task completion |
| GET | /api/v1/dashboard/intelligence | Intelligence metrics and recommendations |
| POST | /api/v1/dashboard/intelligence/recommendations/:id/apply | Apply a recommendation, reapplying preserves its applied timestamp |
| POST | /api/v1/dashboard/intelligence/ask | Accept a non-blank query and return reply and intentCategory |

Dashboard tasks and applied recommendations are kept in Core process memory. The assistant builds replies from dashboard data and keyword rules.

### /notifications

Source: [notifications.router.js](../applications/core/src/modules/notifications/notifications.router.js).

| Method | Path | Behavior |
| --- | --- | --- |
| GET | /api/v1/notifications | Return items, unreadCount and total. Use ?unread=true to filter items only |
| POST | /api/v1/notifications/read-all | Mark current notifications as read and return marked count |
| POST | /api/v1/notifications/:id/read | Mark an existing notification as read and return id and read. Unknown IDs return 404 |

Reminders are computed from tasks, the harvest schedule and recent telemetry alerts. Read flags are stored in PostgreSQL and survive a Core restart. They are shared across the Console in this single-user deployment. The telemetry alert list itself is currently kept in process memory.

## Inline aliases

These routes are declared directly in routes/v1/index.js.

| Method | Path |
| --- | --- |
| GET | /api/v1/buildings |
| GET | /api/v1/products |
| GET | /api/v1/units |
| GET | /api/v1/resource-flows |
| GET | /api/v1/resource-flows/:id |
| GET | /api/v1/telemetry/live |
| GET | /api/v1/telemetry/stream |
| GET | /api/v1/telemetry/historical |
| GET | /api/v1/telemetry/policy |
| PUT | /api/v1/telemetry/policy |
| POST | /api/v1/telemetry/ingest |
| GET | /api/v1/telemetry/dump-load |
| GET | /api/v1/telemetry |

## Telemetry on the Resources page

Console uses `GET /api/v1/telemetry/live`, `GET /api/v1/telemetry/stream`, and `POST /api/v1/telemetry/ingest`. The latest snapshot includes the reading timestamp. Console retains the last reading when SSE is disconnected, tries REST every 10 seconds while disconnected, and resumes SSE automatically. The latest readings are held in Core memory, while the solar metric is recorded when the configured zone exists.

`GET /api/v1/telemetry/policy` reads the current policy. `PUT /api/v1/telemetry/policy` validates changes and persists them in PostgreSQL. Core restores that policy on startup.

## Validation and known limitations

Validation is implemented per handler/service; there is no universal DTO validation pipeline or mounted authentication middleware. Error conventions do not imply authentication is implemented. Some endpoints return memory/constant-backed data even if PostgreSQL is unavailable.

For the universal-batch transition payload and allowed states, see the [batch engine guide](batch-engine-spec.md#allowed-transitions).

Source-of-truth files: core/src/app.js, core/src/routes/index.js and core/src/routes/v1/index.js. Update this inventory when adding, removing or remounting routes.
