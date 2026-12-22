# API Response Contract — v1

See [the Core documentation index](README.md) for setup, persistence and testing, and [the mounted route inventory](../../../docs/api-contracts.md) for endpoint paths. Interactive Swagger UI is served at `/api/docs` and OpenAPI 3.0.3 JSON at `/api/docs.json` (static export: [docs/openapi.json](../../../docs/openapi.json)).

All REST JSON endpoints under `/api/*` and `/api/v1/*` return the standardized 6-key response envelope with `X-Request-Id` header tracing. The machine-readable schema is [api-response.schema.json](api-response.schema.json).

## Success

HTTP `200` for reads/updates/deletes (`data: null` on delete), `201` for creates:

```json
{
  "success": true,
  "message": "Operation successful",
  "data": { "id": "example" },
  "meta": null,
  "error": null,
  "requestId": "9c3f1f6a-8c2d-4c87-a088-58cb85a31099"
}
```

Paginated responses populate `meta.pagination` with `page`, `limit`, `total`, `totalPages`, `hasNextPage`, and `hasPrevPage`.

## Failure

HTTP status reflects the error class; clients branch on `error.code` and display top-level `message`:

```json
{
  "success": false,
  "message": "Validation failed",
  "data": null,
  "meta": null,
  "error": {
    "code": "VALIDATION_ERROR",
    "details": [
      { "field": "newStatus", "message": "Provide a valid batch status" }
    ]
  },
  "requestId": "9c3f1f6a-8c2d-4c87-a088-58cb85a31099"
}
```

| HTTP | Default code | Meaning |
| --- | --- | --- |
| 400 | BAD_REQUEST | Invalid request; malformed JSON uses `INVALID_JSON`; schema failures use `VALIDATION_ERROR` |
| 401 | UNAUTHORIZED | Missing, invalid, or expired JWT Bearer token |
| 403 | FORBIDDEN | Authenticated user lacks required role (`ADMIN`) |
| 404 | RESOURCE_NOT_FOUND | Record missing; unknown URL uses `ROUTE_NOT_FOUND` |
| 409 | CONFLICT | Request conflicts with resource state |
| 413 | PAYLOAD_TOO_LARGE | Body exceeds parser limit |
| 422 | VALIDATION_ERROR | Semantic validation failed |
| 429 | RATE_LIMIT_EXCEEDED | Retry according to standard rate-limit headers |
| 500 | INTERNAL_SERVER_ERROR | Unexpected server failure (internal stacks are never leaked) |
| 503 | SERVICE_UNAVAILABLE | Temporary server or database unavailability |

## Special Responses

- **SSE Telemetry**: `/api/v1/telemetry/stream` and `/api/v1/energy-water/stream` use `text/event-stream` with `data: ...` JSON telemetry snapshots.
- **Audit Export**: `/api/v1/intelligence/audit` exports serialized audit JSON directly.

## Console Integration

The shared Console API client (`applications/console/src/services/apiClient.js` & `api.js`) unwraps `data` for success responses, attaches Bearer tokens when present, and exposes `ApiError` (`message`, `statusCode`, `code`, `details`, `requestId`).
