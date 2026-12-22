import env from '../config/env.js';

const envelope = (data, { message = 'Operation successful', meta } = {}) => ({
  type: 'object',
  required: ['success', 'message', 'data', 'meta', 'error', 'requestId'],
  properties: {
    success: { type: 'boolean', example: true },
    message: { type: 'string', example: message },
    data,
    meta: meta || { type: 'object', nullable: true, additionalProperties: true, example: null },
    error: { type: 'object', nullable: true, additionalProperties: true, example: null },
    requestId: { type: 'string', nullable: true, example: '9c3f1f6a-8c2d-4c87-a088-58cb85a31099' },
  },
});

const ok = (description, data, opts = {}) => ({
  description,
  content: { 'application/json': { schema: envelope(data, opts) } },
});

const jsonBody = (schemaRef, required = true) => ({
  required,
  content: {
    'application/json': {
      schema: typeof schemaRef === 'string' ? { $ref: `#/components/schemas/${schemaRef}` } : schemaRef,
    },
  },
});

const err = (codes) =>
  Object.fromEntries(
    codes.map((c) => [
      c,
      {
        description:
          {
            400: 'BAD_REQUEST / VALIDATION_ERROR',
            401: 'UNAUTHORIZED — Missing, invalid, or expired JWT Bearer token',
            403: 'FORBIDDEN — Requires ADMIN role',
            404: 'RESOURCE_NOT_FOUND — Requested resource was not found',
            409: 'CONFLICT — Unique constraint or state conflict',
            429: 'RATE_LIMIT_EXCEEDED — Too many requests',
            503: 'SERVICE_UNAVAILABLE — Database connection degraded',
          }[c] || 'ERROR',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/ErrorEnvelope' } } },
      },
    ]),
  );

const secured = [{ bearer: [] }];
const idParam = (desc = 'Resource ID') => [
  { name: 'id', in: 'path', required: true, description: desc, schema: { type: 'string' } },
];
const codeParam = (desc = 'Zone code (e.g. Z-01)') => [
  { name: 'code', in: 'path', required: true, description: desc, schema: { type: 'string', example: 'Z-01' } },
];
const pageParams = [
  { name: 'page', in: 'query', required: false, schema: { type: 'integer', minimum: 1, default: 1 } },
  { name: 'limit', in: 'query', required: false, schema: { type: 'integer', minimum: 1, maximum: 100, default: 20 } },
];
const paginatedMeta = {
  type: 'object',
  properties: {
    pagination: { $ref: '#/components/schemas/Pagination' },
  },
};

const sseResponse = {
  description: 'Server-Sent Events (SSE) live telemetry stream',
  content: {
    'text/event-stream': {
      schema: { type: 'string', example: 'data: {"solarKw":4.2,"batterySoC":84.5,"timestamp":"2026-12-22T07:00:00.000Z"}\n\n' },
    },
  },
};

export function buildOpenApi() {
  return {
    openapi: '3.0.3',
    info: {
      title: env.APP_NAME,
      version: env.APP_VERSION,
      description:
        "Terra Interface Home OS REST API for Vincent's Farm (300 m² Master Plan). All JSON endpoints use the standardized 6-key response envelope (`success`, `message`, `data`, `meta`, `error`, `requestId`), `X-Request-Id` tracing, PostgreSQL 17 + Prisma persistence, JWT authentication, and real-time SSE microgrid telemetry.",
    },
    servers: [
      { url: 'http://localhost:4000', description: 'Local Development Server' },
    ],
    tags: [
      { name: 'Observability', description: 'Health, version, public metadata, admin monitoring & system audit logs' },
      { name: 'Auth', description: 'JWT login, refresh token rotation, logout & active user profile' },
      { name: 'Dashboard', description: 'Aggregated console view payloads & interactive dashboard mutations' },
      { name: 'Notifications', description: 'Operational notification center & persistent read receipts' },
      { name: 'Homesteads', description: 'Homestead profile, operational status & autonomy overview' },
      { name: 'Zones', description: 'Spatial zones, buildings & facilities hierarchy' },
      { name: 'Spatial', description: 'Canonical master plan & zone coordinate lookups' },
      { name: 'Batches', description: 'Universal batch lifecycle engine, state transitions, events & outputs' },
      { name: 'Catalog', description: 'Dynamic product definitions, measurement units & unit conversion' },
      { name: 'Production', description: 'Cross-domain production summary & categories' },
      { name: 'Cultivation', description: 'Hydroponics, microgreens calibration & nutrient dosing' },
      { name: 'Livestock', description: 'Poultry/ruminant tracking, egg harvest, feeding & mortality logs' },
      { name: 'Aquaculture', description: 'Bio-pond water quality, feeding logs & aeration schedules' },
      { name: 'Circular', description: 'BSF bioconversion trays, maggot harvests & thermophilic compost piles' },
      { name: 'Inventory', description: 'Multi-location stock items, storage locations & stock ledger movements' },
      { name: 'Resources', description: 'Closed-loop resource flows & ecological exchange overview' },
      { name: 'Activities', description: 'Homestead operational tasks & work order checklist' },
      { name: 'Intelligence', description: 'Autonomy scores, AI recommendations, plant diagnosis, forecast & Tia query' },
      { name: 'Energy & Water', description: 'Microgrid live/historical telemetry, dispatch policy, IoT gateway & SSE stream' },
      { name: 'Events', description: 'Domain event bus audit log & telemetry alert history' },
    ],
    components: {
      securitySchemes: {
        bearer: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Paste JWT accessToken from POST /api/v1/auth/login',
        },
      },
      schemas: {
        ErrorBody: {
          type: 'object',
          required: ['code', 'details'],
          properties: {
            code: {
              type: 'string',
              enum: [
                'BAD_REQUEST',
                'VALIDATION_ERROR',
                'INVALID_JSON',
                'UNAUTHORIZED',
                'FORBIDDEN',
                'RESOURCE_NOT_FOUND',
                'ROUTE_NOT_FOUND',
                'CONFLICT',
                'PAYLOAD_TOO_LARGE',
                'RATE_LIMIT_EXCEEDED',
                'INTERNAL_SERVER_ERROR',
                'SERVICE_UNAVAILABLE',
                'REQUEST_FAILED',
              ],
              example: 'VALIDATION_ERROR',
            },
            details: {
              nullable: true,
              oneOf: [
                { type: 'array', items: { type: 'object', additionalProperties: true } },
                { type: 'object', additionalProperties: true },
              ],
            },
          },
        },
        ErrorEnvelope: {
          type: 'object',
          required: ['success', 'message', 'data', 'meta', 'error', 'requestId'],
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string', example: 'Requested endpoint was not found' },
            data: { type: 'object', nullable: true, additionalProperties: true, example: null },
            meta: { type: 'object', nullable: true, additionalProperties: true, example: null },
            error: { $ref: '#/components/schemas/ErrorBody' },
            requestId: { type: 'string', nullable: true, example: '9c3f1f6a-8c2d-4c87-a088-58cb85a31099' },
          },
        },
        Pagination: {
          type: 'object',
          required: ['page', 'limit', 'total', 'totalPages', 'hasNextPage', 'hasPrevPage'],
          properties: {
            page: { type: 'integer', example: 1 },
            limit: { type: 'integer', example: 20 },
            total: { type: 'integer', example: 42 },
            totalPages: { type: 'integer', example: 3 },
            hasNextPage: { type: 'boolean', example: true },
            hasPrevPage: { type: 'boolean', example: false },
          },
        },
        StructuredPayload: {
          type: 'object',
          additionalProperties: true,
          description: 'Domain-structured JSON object payload',
        },
        RootInfo: {
          type: 'object',
          properties: {
            application: { type: 'string', example: env.APP_NAME },
            version: { type: 'string', example: env.APP_VERSION },
            homestead: { type: 'string', example: "Vincent's Farm (300 m² Master Plan)" },
            docs: { type: 'string', example: '/api/docs' },
            health: { type: 'string', example: '/api/health' },
            timestamp: { type: 'string', format: 'date-time' },
          },
        },
        HealthData: {
          type: 'object',
          properties: {
            status: { type: 'string', enum: ['healthy', 'degraded'], example: 'healthy' },
            application: { type: 'string', example: env.APP_NAME },
            version: { type: 'string', example: env.APP_VERSION },
            environment: { type: 'string', example: 'development' },
            homestead: { type: 'string', example: "Vincent's Farm (300 m² Master Plan)" },
            database: {
              type: 'object',
              properties: {
                status: { type: 'string', enum: ['connected', 'disconnected'], example: 'connected' },
                mode: { type: 'string', enum: ['NEON', 'LOCAL', 'REMOTE'], example: 'LOCAL' },
                error: { type: 'string', nullable: true },
              },
            },
            uptimeSeconds: { type: 'integer', example: 120 },
            timestamp: { type: 'string', format: 'date-time' },
          },
        },
        VersionData: {
          type: 'object',
          properties: {
            service: { type: 'string', example: env.APP_NAME },
            version: { type: 'string', example: env.APP_VERSION },
            environment: { type: 'string', example: 'development' },
            nodeVersion: { type: 'string', example: 'v24.18.1' },
            timestamp: { type: 'string', format: 'date-time' },
          },
        },
        PublicData: {
          type: 'object',
          properties: {
            name: { type: 'string', example: 'Terra Interface' },
            service: { type: 'string', example: env.APP_NAME },
            version: { type: 'string', example: env.APP_VERSION },
            homestead: { type: 'string', example: "Vincent's Farm (300 m² Master Plan)" },
            apiPrefix: { type: 'string', example: '/api/v1' },
            docsUrl: { type: 'string', example: '/api/docs' },
            openApiUrl: { type: 'string', example: '/api/docs.json' },
            timestamp: { type: 'string', format: 'date-time' },
          },
        },
        MonitoringData: {
          type: 'object',
          properties: {
            status: { type: 'string', enum: ['healthy', 'degraded'], example: 'healthy' },
            uptimeSeconds: { type: 'integer', example: 240 },
            database: {
              type: 'object',
              properties: {
                status: { type: 'string', enum: ['up', 'down'], example: 'up' },
                mode: { type: 'string', enum: ['NEON', 'LOCAL', 'REMOTE'], example: 'LOCAL' },
                counts: {
                  type: 'object',
                  properties: {
                    users: { type: 'integer', example: 5 },
                    homesteads: { type: 'integer', example: 1 },
                    zones: { type: 'integer', example: 7 },
                    batches: { type: 'integer', example: 5 },
                    inventoryItems: { type: 'integer', example: 6 },
                    telemetryReadings: { type: 'integer', example: 1 },
                    workOrders: { type: 'integer', example: 1 },
                    activityLogs: { type: 'integer', example: 3 },
                  },
                },
              },
            },
            memory: {
              type: 'object',
              properties: {
                rssMb: { type: 'integer', example: 88 },
                heapUsedMb: { type: 'integer', example: 46 },
                heapTotalMb: { type: 'integer', example: 64 },
              },
            },
            timestamp: { type: 'string', format: 'date-time' },
          },
        },
        ActivityLog: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            actorId: { type: 'string', format: 'uuid', nullable: true },
            actorEmail: { type: 'string', format: 'email', nullable: true, example: 'vincent@owner.com' },
            action: { type: 'string', example: 'AUTH_LOGIN' },
            resource: { type: 'string', nullable: true, example: 'auth' },
            method: { type: 'string', nullable: true, example: 'POST' },
            path: { type: 'string', nullable: true, example: '/api/v1/auth/login' },
            statusCode: { type: 'integer', nullable: true, example: 200 },
            requestId: { type: 'string', nullable: true },
            metadata: { type: 'object', nullable: true, additionalProperties: true },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        User: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            name: { type: 'string', example: 'Vincent Owner' },
            username: { type: 'string', example: 'vincent' },
            email: { type: 'string', format: 'email', example: 'vincent@owner.com' },
            role: { type: 'string', enum: ['ADMIN', 'MEMBER'], example: 'ADMIN' },
            isActive: { type: 'boolean', example: true },
            lastLoginAt: { type: 'string', format: 'date-time', nullable: true },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        AuthTokens: {
          type: 'object',
          required: ['accessToken', 'refreshToken'],
          properties: {
            accessToken: { type: 'string' },
            refreshToken: { type: 'string' },
          },
        },
        AuthSession: {
          type: 'object',
          properties: {
            user: { $ref: '#/components/schemas/User' },
            tokens: { $ref: '#/components/schemas/AuthTokens' },
            accessToken: { type: 'string' },
            refreshToken: { type: 'string' },
          },
        },
        LoginRequest: {
          type: 'object',
          required: ['password'],
          properties: {
            email: { type: 'string', example: 'vincent@owner.com' },
            username: { type: 'string', example: 'vincent' },
            identifier: { type: 'string', example: 'vincent@owner.com' },
            password: { type: 'string', example: '123' },
          },
        },
        RefreshRequest: {
          type: 'object',
          required: ['refreshToken'],
          properties: {
            refreshToken: { type: 'string' },
          },
        },
        CreateTaskRequest: {
          type: 'object',
          required: ['title'],
          properties: {
            title: { type: 'string', example: 'Inspect greenhouse NFT pump pressure' },
            zone: { type: 'string', example: 'Z-01' },
            domain: { type: 'string', example: 'CULTIVATION' },
            priority: { type: 'string', enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'], default: 'MEDIUM' },
            dueDate: { type: 'string', format: 'date-time' },
            notes: { type: 'string' },
          },
        },
        CreateBatchRequest: {
          type: 'object',
          required: ['name', 'domain'],
          properties: {
            code: { type: 'string', example: 'CLT-2026-009' },
            name: { type: 'string', example: 'Pakcoy Hydroponic Cycle 9' },
            domain: { type: 'string', enum: ['CULTIVATION', 'LIVESTOCK', 'AQUACULTURE', 'CIRCULAR'] },
            zoneId: { type: 'string', format: 'uuid' },
            productId: { type: 'string', format: 'uuid' },
            status: { type: 'string', enum: ['PLANNED', 'ACTIVE', 'ON_HOLD', 'COMPLETED', 'CANCELLED'], default: 'ACTIVE' },
            notes: { type: 'string' },
          },
          additionalProperties: true,
        },
        TransitionBatchRequest: {
          type: 'object',
          required: ['newStatus'],
          properties: {
            newStatus: { type: 'string', enum: ['PLANNED', 'ACTIVE', 'ON_HOLD', 'COMPLETED', 'CANCELLED'], example: 'ON_HOLD' },
            reason: { type: 'string', example: 'Inspect nutrient reservoir pump' },
          },
        },
        BatchEventRequest: {
          type: 'object',
          required: ['eventType'],
          properties: {
            eventType: { type: 'string', example: 'FEEDING' },
            notes: { type: 'string', example: 'Routine morning schedule' },
            metadata: { type: 'object', additionalProperties: true },
          },
          additionalProperties: true,
        },
        BatchOutputRequest: {
          type: 'object',
          required: ['quantity'],
          properties: {
            productName: { type: 'string', example: 'Fresh Pakcoy' },
            quantity: { type: 'number', example: 4.5 },
            unit: { type: 'string', example: 'kg' },
            grade: { type: 'string', example: 'A' },
            inventoryItemId: { type: 'string', format: 'uuid' },
          },
          additionalProperties: true,
        },
        CreateProductRequest: {
          type: 'object',
          required: ['name'],
          properties: {
            name: { type: 'string', example: 'Organic Baby Spinach' },
            categoryId: { type: 'string', format: 'uuid' },
            domain: { type: 'string', example: 'CULTIVATION' },
            unit: { type: 'string', example: 'kg' },
          },
          additionalProperties: true,
        },
        ConvertUnitRequest: {
          type: 'object',
          required: ['value', 'fromUnit', 'toUnit'],
          properties: {
            value: { type: 'number', example: 2.5 },
            fromUnit: { type: 'string', example: 'kg' },
            toUnit: { type: 'string', example: 'g' },
          },
        },
        NutrientDosingRequest: {
          type: 'object',
          required: ['ecTarget', 'currentEc', 'reservoirLiters'],
          properties: {
            ecTarget: { type: 'number', example: 1.8 },
            currentEc: { type: 'number', example: 1.2 },
            reservoirLiters: { type: 'number', example: 200 },
          },
        },
        EggHarvestRequest: {
          type: 'object',
          required: ['count'],
          properties: {
            batchId: { type: 'string', format: 'uuid' },
            count: { type: 'integer', minimum: 1, example: 24 },
            grade: { type: 'string', example: 'A' },
            notes: { type: 'string' },
          },
          additionalProperties: true,
        },
        LivestockFeedRequest: {
          type: 'object',
          required: ['amountKg'],
          properties: {
            batchId: { type: 'string', format: 'uuid' },
            feedType: { type: 'string', example: 'Layer Mash + BSF Larvae' },
            amountKg: { type: 'number', example: 3.5 },
            notes: { type: 'string' },
          },
          additionalProperties: true,
        },
        MortalityRequest: {
          type: 'object',
          required: ['count'],
          properties: {
            batchId: { type: 'string', format: 'uuid' },
            count: { type: 'integer', minimum: 1, example: 1 },
            cause: { type: 'string', example: 'Heat stress' },
          },
          additionalProperties: true,
        },
        WaterTestRequest: {
          type: 'object',
          properties: {
            pondId: { type: 'string' },
            batchId: { type: 'string', format: 'uuid' },
            ph: { type: 'number', example: 7.2 },
            dissolvedOxygenMgL: { type: 'number', example: 6.1 },
            temperatureC: { type: 'number', example: 26.5 },
            ammoniaMgL: { type: 'number', example: 0.02 },
          },
          additionalProperties: true,
        },
        AquacultureFeedRequest: {
          type: 'object',
          required: ['amountKg'],
          properties: {
            pondId: { type: 'string' },
            batchId: { type: 'string', format: 'uuid' },
            feedType: { type: 'string', example: 'Floating Pellet 32% Protein' },
            amountKg: { type: 'number', example: 1.2 },
          },
          additionalProperties: true,
        },
        BsfFeedRequest: {
          type: 'object',
          required: ['substrateKg'],
          properties: {
            batchId: { type: 'string', format: 'uuid' },
            substrateType: { type: 'string', example: 'Kitchen Organic Waste' },
            substrateKg: { type: 'number', example: 8.0 },
          },
          additionalProperties: true,
        },
        MaggotHarvestRequest: {
          type: 'object',
          required: ['harvestKg'],
          properties: {
            batchId: { type: 'string', format: 'uuid' },
            harvestKg: { type: 'number', example: 2.4 },
            destination: { type: 'string', example: 'Poultry & Catfish Feed' },
          },
          additionalProperties: true,
        },
        CompostTurnRequest: {
          type: 'object',
          properties: {
            batchId: { type: 'string', format: 'uuid' },
            temperatureC: { type: 'number', example: 58.5 },
            moisturePercent: { type: 'number', example: 55 },
            notes: { type: 'string' },
          },
          additionalProperties: true,
        },
        CompostHarvestRequest: {
          type: 'object',
          required: ['harvestKg'],
          properties: {
            batchId: { type: 'string', format: 'uuid' },
            harvestKg: { type: 'number', example: 18.0 },
            notes: { type: 'string' },
          },
          additionalProperties: true,
        },
        CreateInventoryItemRequest: {
          type: 'object',
          required: ['name'],
          properties: {
            sku: { type: 'string', example: 'INV-SEED-009' },
            name: { type: 'string', example: 'Kale Nero Seeds' },
            category: { type: 'string', example: 'SEEDS' },
            quantity: { type: 'number', example: 15 },
            unit: { type: 'string', example: 'pack' },
            minThreshold: { type: 'number', example: 5 },
            locationId: { type: 'string', format: 'uuid' },
          },
          additionalProperties: true,
        },
        StockMovementRequest: {
          type: 'object',
          required: ['inventoryItemId', 'type', 'quantity'],
          properties: {
            inventoryItemId: { type: 'string', format: 'uuid' },
            type: { type: 'string', enum: ['IN', 'OUT', 'ADJUSTMENT', 'TRANSFER'], example: 'IN' },
            quantity: { type: 'number', example: 10 },
            reason: { type: 'string', example: 'Harvest restock from Z-01' },
          },
          additionalProperties: true,
        },
        PlantDiagnosisRequest: {
          type: 'object',
          properties: {
            crop: { type: 'string', example: 'Pakcoy' },
            symptoms: { type: 'string', example: 'Yellowing lower leaves with slow growth' },
            ec: { type: 'number', example: 1.1 },
            ph: { type: 'number', example: 6.8 },
          },
          additionalProperties: true,
        },
        IntelligenceQueryRequest: {
          type: 'object',
          required: ['question'],
          properties: {
            question: { type: 'string', example: 'How is battery autonomy looking for tonight?' },
            context: { type: 'object', additionalProperties: true },
          },
          additionalProperties: true,
        },
        DispatchPolicyRequest: {
          type: 'object',
          properties: {
            solarDumpMode: { type: 'string', example: 'WATER_HEATER_FIRST' },
            rainwaterPriority: { type: 'string', example: 'IRRIGATION_FIRST' },
            batteryFloorReservePercent: { type: 'number', minimum: 10, maximum: 80, example: 25 },
            stewardName: { type: 'string', example: 'Vincent' },
          },
          additionalProperties: true,
        },
        TelemetryIngestRequest: {
          type: 'object',
          properties: {
            zoneId: { type: 'string', format: 'uuid' },
            metric: { type: 'string', example: 'SOLAR_KW' },
            value: { type: 'number', example: 4.8 },
            unit: { type: 'string', example: 'kW' },
          },
          additionalProperties: true,
        },
        GatewayIngestRequest: {
          type: 'object',
          required: ['protocol', 'payload'],
          properties: {
            protocol: { type: 'string', enum: ['MODBUS_PZEM', 'ATLAS_SCIENTIFIC'], example: 'MODBUS_PZEM' },
            sensorId: { type: 'string' },
            payload: { type: 'string', example: '01040409290064' },
          },
          additionalProperties: true,
        },
      },
    },
    paths: {
      // --- Root & Observability ---
      '/': {
        get: {
          tags: ['Observability'],
          summary: 'API engine root status metadata',
          responses: { 200: ok('Root service info', { $ref: '#/components/schemas/RootInfo' }) },
        },
      },
      '/health': {
        get: {
          tags: ['Observability'],
          summary: 'Health check alias (root)',
          responses: {
            200: ok('Service is healthy', { $ref: '#/components/schemas/HealthData' }),
            ...err([503]),
          },
        },
      },
      '/api/health': {
        get: {
          tags: ['Observability'],
          summary: 'Canonical service & PostgreSQL connectivity health check',
          responses: {
            200: ok('Service is healthy', { $ref: '#/components/schemas/HealthData' }),
            ...err([503]),
          },
        },
      },
      '/api/version': {
        get: {
          tags: ['Observability'],
          summary: 'Service semantic version and Node.js runtime metadata',
          responses: { 200: ok('Version metadata', { $ref: '#/components/schemas/VersionData' }) },
        },
      },
      '/api/public': {
        get: {
          tags: ['Observability'],
          summary: 'Public platform capabilities and OpenAPI links',
          responses: { 200: ok('Public platform metadata', { $ref: '#/components/schemas/PublicData' }) },
        },
      },
      '/api/monitoring': {
        get: {
          tags: ['Observability'],
          summary: 'System memory metrics and PostgreSQL record counts (ADMIN only)',
          security: secured,
          responses: {
            200: ok('Monitoring metrics', { $ref: '#/components/schemas/MonitoringData' }),
            ...err([401, 403]),
          },
        },
      },
      '/api/activities': {
        get: {
          tags: ['Observability'],
          summary: 'Paginated system audit activity logs (ADMIN only)',
          security: secured,
          parameters: pageParams,
          responses: {
            200: ok('Paginated audit logs', { type: 'array', items: { $ref: '#/components/schemas/ActivityLog' } }, { meta: paginatedMeta }),
            ...err([401, 403]),
          },
        },
      },

      // --- Auth ---
      '/api/v1/auth/login': {
        post: {
          tags: ['Auth'],
          summary: 'Authenticate with email or username and password',
          requestBody: jsonBody('LoginRequest'),
          responses: {
            200: ok('Authenticated session', { $ref: '#/components/schemas/AuthSession' }, { message: 'Login successful' }),
            ...err([400, 401, 403]),
          },
        },
      },
      '/api/v1/auth/refresh': {
        post: {
          tags: ['Auth'],
          summary: 'Rotate JWT access & refresh tokens',
          requestBody: jsonBody('RefreshRequest'),
          responses: {
            200: ok('Rotated session tokens', { $ref: '#/components/schemas/AuthSession' }, { message: 'Tokens refreshed successfully' }),
            ...err([400, 401]),
          },
        },
      },
      '/api/v1/auth/logout': {
        post: {
          tags: ['Auth'],
          summary: 'Revoke active refresh session',
          security: secured,
          responses: {
            200: ok('Logged out (data: null)', { type: 'object', nullable: true, additionalProperties: true, example: null }, { message: 'Logged out successfully' }),
            ...err([401]),
          },
        },
      },
      '/api/v1/auth/me': {
        get: {
          tags: ['Auth'],
          summary: 'Retrieve current authenticated user profile',
          security: secured,
          responses: {
            200: ok('Current user profile', { $ref: '#/components/schemas/User' }),
            ...err([401, 404]),
          },
        },
      },

      // --- Dashboard ---
      '/api/v1/dashboard/overview': {
        get: {
          tags: ['Dashboard'],
          summary: 'Aggregated homestead overview dashboard payload',
          responses: { 200: ok('Overview dashboard', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },
      '/api/v1/dashboard/map': {
        get: {
          tags: ['Dashboard'],
          summary: 'Interactive farm map zones & resource flow overlay payload',
          responses: { 200: ok('Map dashboard', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },
      '/api/v1/dashboard/production': {
        get: {
          tags: ['Dashboard'],
          summary: 'Production dashboard across cultivation, livestock, aquaculture & circular domains',
          responses: { 200: ok('Production dashboard', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },
      '/api/v1/dashboard/resources': {
        get: {
          tags: ['Dashboard'],
          summary: 'Energy, water, and circular resource flow dashboard payload',
          responses: { 200: ok('Resources dashboard', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },
      '/api/v1/dashboard/activities': {
        get: {
          tags: ['Dashboard'],
          summary: 'Operational activities & work orders dashboard payload',
          responses: { 200: ok('Activities dashboard', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },
      '/api/v1/dashboard/activities/tasks': {
        post: {
          tags: ['Dashboard'],
          summary: 'Create a new operational task from dashboard view',
          requestBody: jsonBody('CreateTaskRequest'),
          responses: { 201: ok('Task created', { $ref: '#/components/schemas/StructuredPayload' }), ...err([400]) },
        },
      },
      '/api/v1/dashboard/activities/tasks/{id}/toggle': {
        patch: {
          tags: ['Dashboard'],
          summary: 'Toggle task completion status from dashboard view',
          parameters: idParam('Task ID'),
          responses: { 200: ok('Task toggled', { $ref: '#/components/schemas/StructuredPayload' }), ...err([404]) },
        },
      },
      '/api/v1/dashboard/intelligence': {
        get: {
          tags: ['Dashboard'],
          summary: 'Intelligence & Tia assistant dashboard summary',
          responses: { 200: ok('Intelligence dashboard', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },
      '/api/v1/dashboard/intelligence/recommendations/{id}/apply': {
        post: {
          tags: ['Dashboard'],
          summary: 'Apply an AI recommendation from dashboard view',
          parameters: idParam('Recommendation ID'),
          responses: { 200: ok('Recommendation applied', { $ref: '#/components/schemas/StructuredPayload' }), ...err([404]) },
        },
      },
      '/api/v1/dashboard/intelligence/ask': {
        post: {
          tags: ['Dashboard'],
          summary: 'Ask Tia AI assistant a homestead operational question',
          requestBody: jsonBody('IntelligenceQueryRequest'),
          responses: { 200: ok('Assistant answer', { $ref: '#/components/schemas/StructuredPayload' }), ...err([400]) },
        },
      },

      // --- Notifications ---
      '/api/v1/notifications': {
        get: {
          tags: ['Notifications'],
          summary: 'List operational alerts and persistent read states',
          responses: { 200: ok('Notifications list', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },
      '/api/v1/notifications/read-all': {
        post: {
          tags: ['Notifications'],
          summary: 'Mark all active notifications as read',
          responses: { 200: ok('All notifications marked read', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },
      '/api/v1/notifications/{id}/read': {
        post: {
          tags: ['Notifications'],
          summary: 'Mark a single notification as read',
          parameters: idParam('Notification ID'),
          responses: { 200: ok('Notification marked read', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },

      // --- Homesteads ---
      '/api/v1/homesteads': {
        get: {
          tags: ['Homesteads'],
          summary: 'Get canonical homestead profile (default alias)',
          responses: { 200: ok('Homestead profile', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },
      '/api/v1/homesteads/profile': {
        get: {
          tags: ['Homesteads'],
          summary: 'Get canonical homestead profile & master plan specifications',
          responses: { 200: ok('Homestead profile', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },
      '/api/v1/homesteads/status': {
        get: {
          tags: ['Homesteads'],
          summary: 'Get live homestead operational status summary',
          responses: { 200: ok('Homestead status', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },
      '/api/v1/homesteads/autonomy': {
        get: {
          tags: ['Homesteads'],
          summary: 'Get food, energy, water, and circularity autonomy index',
          responses: { 200: ok('Autonomy index', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },

      // --- Zones & Buildings ---
      '/api/v1/zones': {
        get: {
          tags: ['Zones'],
          summary: 'List spatial zones and facilities (default alias)',
          responses: { 200: ok('Zones and facilities', { type: 'array', items: { $ref: '#/components/schemas/StructuredPayload' } }) },
        },
      },
      '/api/v1/zones/facilities': {
        get: {
          tags: ['Zones'],
          summary: 'List all facilities across homestead zones',
          responses: { 200: ok('Facilities list', { type: 'array', items: { $ref: '#/components/schemas/StructuredPayload' } }) },
        },
      },
      '/api/v1/zones/facilities/{id}': {
        get: {
          tags: ['Zones'],
          summary: 'Get single facility detail by UUID',
          parameters: idParam('Facility UUID'),
          responses: { 200: ok('Facility detail', { $ref: '#/components/schemas/StructuredPayload' }), ...err([404]) },
        },
      },
      '/api/v1/zones/buildings': {
        get: {
          tags: ['Zones'],
          summary: 'List homestead buildings with footprint and roof areas',
          responses: { 200: ok('Buildings list', { type: 'array', items: { $ref: '#/components/schemas/StructuredPayload' } }) },
        },
      },
      '/api/v1/buildings': {
        get: {
          tags: ['Zones'],
          summary: 'List homestead buildings (direct alias)',
          responses: { 200: ok('Buildings list', { type: 'array', items: { $ref: '#/components/schemas/StructuredPayload' } }) },
        },
      },

      // --- Spatial ---
      '/api/v1/spatial/zones': {
        get: {
          tags: ['Spatial'],
          summary: 'List spatial zone definitions and areas',
          responses: { 200: ok('Spatial zones', { type: 'array', items: { $ref: '#/components/schemas/StructuredPayload' } }) },
        },
      },
      '/api/v1/spatial/zones/{code}': {
        get: {
          tags: ['Spatial'],
          summary: 'Get spatial zone detail by zone code',
          parameters: codeParam(),
          responses: { 200: ok('Spatial zone detail', { $ref: '#/components/schemas/StructuredPayload' }), ...err([404]) },
        },
      },
      '/api/v1/spatial/canonical': {
        get: {
          tags: ['Spatial'],
          summary: 'Get canonical homestead spatial master plan graph',
          responses: { 200: ok('Canonical spatial model', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },

      // --- Batches & Universal Batches ---
      '/api/v1/batches': {
        get: {
          tags: ['Batches'],
          summary: 'List all production batches',
          responses: { 200: ok('Batches list', { type: 'array', items: { $ref: '#/components/schemas/StructuredPayload' } }) },
        },
      },
      '/api/v1/batches/{id}': {
        get: {
          tags: ['Batches'],
          summary: 'Get batch detail by UUID',
          parameters: idParam('Batch UUID'),
          responses: { 200: ok('Batch detail', { $ref: '#/components/schemas/StructuredPayload' }), ...err([404]) },
        },
      },
      '/api/v1/universal-batches': {
        get: {
          tags: ['Batches'],
          summary: 'List universal batches filtered by domain or status',
          parameters: [
            { name: 'domain', in: 'query', required: false, schema: { type: 'string', enum: ['CULTIVATION', 'LIVESTOCK', 'AQUACULTURE', 'CIRCULAR'] } },
            { name: 'status', in: 'query', required: false, schema: { type: 'string', enum: ['PLANNED', 'ACTIVE', 'ON_HOLD', 'COMPLETED', 'CANCELLED'] } },
          ],
          responses: { 200: ok('Universal batches', { type: 'array', items: { $ref: '#/components/schemas/StructuredPayload' } }) },
        },
        post: {
          tags: ['Batches'],
          summary: 'Create a new universal production batch',
          requestBody: jsonBody('CreateBatchRequest'),
          responses: { 201: ok('Batch created', { $ref: '#/components/schemas/StructuredPayload' }), ...err([400]) },
        },
      },
      '/api/v1/universal-batches/form-options': {
        get: {
          tags: ['Batches'],
          summary: 'Retrieve zones and inventory items for batch form dropdowns',
          responses: { 200: ok('Form options', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },
      '/api/v1/universal-batches/{id}': {
        get: {
          tags: ['Batches'],
          summary: 'Get universal batch detail with status history, events & outputs',
          parameters: idParam('Batch UUID'),
          responses: { 200: ok('Universal batch detail', { $ref: '#/components/schemas/StructuredPayload' }), ...err([404]) },
        },
      },
      '/api/v1/universal-batches/{id}/transition': {
        patch: {
          tags: ['Batches'],
          summary: 'Transition batch lifecycle status via validated state machine',
          parameters: idParam('Batch UUID'),
          requestBody: jsonBody('TransitionBatchRequest'),
          responses: { 200: ok('Batch status transitioned', { $ref: '#/components/schemas/StructuredPayload' }), ...err([400, 404]) },
        },
      },
      '/api/v1/universal-batches/{id}/events': {
        post: {
          tags: ['Batches'],
          summary: 'Record an operational lifecycle event on a batch',
          parameters: idParam('Batch UUID'),
          requestBody: jsonBody('BatchEventRequest'),
          responses: { 201: ok('Batch event recorded', { $ref: '#/components/schemas/StructuredPayload' }), ...err([400, 404]) },
        },
      },
      '/api/v1/universal-batches/{id}/outputs': {
        post: {
          tags: ['Batches'],
          summary: 'Record a harvest/production output and update inventory ledger',
          parameters: idParam('Batch UUID'),
          requestBody: jsonBody('BatchOutputRequest'),
          responses: { 201: ok('Batch output recorded', { $ref: '#/components/schemas/StructuredPayload' }), ...err([400, 404]) },
        },
      },

      // --- Catalog, Products & Units ---
      '/api/v1/catalog': {
        get: {
          tags: ['Catalog'],
          summary: 'List product catalog definitions (default alias)',
          responses: { 200: ok('Product catalog', { type: 'array', items: { $ref: '#/components/schemas/StructuredPayload' } }) },
        },
      },
      '/api/v1/catalog/products': {
        get: {
          tags: ['Catalog'],
          summary: 'List product definitions with categories',
          responses: { 200: ok('Product definitions', { type: 'array', items: { $ref: '#/components/schemas/StructuredPayload' } }) },
        },
        post: {
          tags: ['Catalog'],
          summary: 'Create a new product definition in catalog',
          requestBody: jsonBody('CreateProductRequest'),
          responses: { 201: ok('Product definition created', { $ref: '#/components/schemas/StructuredPayload' }), ...err([400]) },
        },
      },
      '/api/v1/catalog/units': {
        get: {
          tags: ['Catalog'],
          summary: 'List measurement units and conversion factors',
          responses: { 200: ok('Measurement units', { type: 'array', items: { $ref: '#/components/schemas/StructuredPayload' } }) },
        },
      },
      '/api/v1/catalog/units/convert': {
        post: {
          tags: ['Catalog'],
          summary: 'Convert quantity between registered measurement units',
          requestBody: jsonBody('ConvertUnitRequest'),
          responses: { 200: ok('Converted quantity', { $ref: '#/components/schemas/StructuredPayload' }), ...err([400]) },
        },
      },
      '/api/v1/products': {
        get: {
          tags: ['Catalog'],
          summary: 'List product definitions (direct alias)',
          responses: { 200: ok('Product definitions', { type: 'array', items: { $ref: '#/components/schemas/StructuredPayload' } }) },
        },
      },
      '/api/v1/units': {
        get: {
          tags: ['Catalog'],
          summary: 'List measurement units (direct alias)',
          responses: { 200: ok('Measurement units', { type: 'array', items: { $ref: '#/components/schemas/StructuredPayload' } }) },
        },
      },

      // --- Production ---
      '/api/v1/production': {
        get: {
          tags: ['Production'],
          summary: 'Get overall production summary (default alias)',
          responses: { 200: ok('Production summary', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },
      '/api/v1/production/summary': {
        get: {
          tags: ['Production'],
          summary: 'Get cross-domain production summary',
          responses: { 200: ok('Production summary', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },
      '/api/v1/production/categories': {
        get: {
          tags: ['Production'],
          summary: 'List production categories',
          responses: { 200: ok('Production categories', { type: 'array', items: { $ref: '#/components/schemas/StructuredPayload' } }) },
        },
      },
      '/api/v1/production/categories/{id}': {
        get: {
          tags: ['Production'],
          summary: 'Get production category detail by ID',
          parameters: idParam('Category UUID'),
          responses: { 200: ok('Category detail', { $ref: '#/components/schemas/StructuredPayload' }), ...err([404]) },
        },
      },

      // --- Cultivation ---
      '/api/v1/cultivation': {
        get: {
          tags: ['Cultivation'],
          summary: 'Get cultivation summary (default alias)',
          responses: { 200: ok('Cultivation summary', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },
      '/api/v1/cultivation/summary': {
        get: {
          tags: ['Cultivation'],
          summary: 'Get greenhouse cultivation & yield summary',
          responses: { 200: ok('Cultivation summary', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },
      '/api/v1/cultivation/microgreens/calibration': {
        get: {
          tags: ['Cultivation'],
          summary: 'Get microgreens tray yield & lighting calibration constants',
          responses: { 200: ok('Microgreens calibration', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },
      '/api/v1/cultivation/catalog': {
        get: {
          tags: ['Cultivation'],
          summary: 'List cultivation crop catalog entries',
          responses: { 200: ok('Cultivation catalog', { type: 'array', items: { $ref: '#/components/schemas/StructuredPayload' } }) },
        },
        post: {
          tags: ['Cultivation'],
          summary: 'Add a new crop to the cultivation catalog',
          requestBody: jsonBody('CreateProductRequest'),
          responses: { 201: ok('Crop created', { $ref: '#/components/schemas/StructuredPayload' }), ...err([400]) },
        },
      },
      '/api/v1/cultivation/batches/active': {
        get: {
          tags: ['Cultivation'],
          summary: 'List active cultivation batches',
          responses: { 200: ok('Active cultivation batches', { type: 'array', items: { $ref: '#/components/schemas/StructuredPayload' } }) },
        },
      },
      '/api/v1/cultivation/nutrient-dosing': {
        post: {
          tags: ['Cultivation'],
          summary: 'Calculate hydroponic AB-mix nutrient dosing volume (mL)',
          requestBody: jsonBody('NutrientDosingRequest'),
          responses: { 200: ok('Nutrient dosing calculation', { $ref: '#/components/schemas/StructuredPayload' }), ...err([400]) },
        },
      },

      // --- Livestock ---
      '/api/v1/livestock': {
        get: {
          tags: ['Livestock'],
          summary: 'Get livestock summary (default alias)',
          responses: { 200: ok('Livestock summary', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },
      '/api/v1/livestock/summary': {
        get: {
          tags: ['Livestock'],
          summary: 'Get poultry and ruminant herd summary',
          responses: { 200: ok('Livestock summary', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },
      '/api/v1/livestock/animals': {
        get: {
          tags: ['Livestock'],
          summary: 'List livestock flocks and animal groups',
          responses: { 200: ok('Livestock list', { type: 'array', items: { $ref: '#/components/schemas/StructuredPayload' } }) },
        },
      },
      '/api/v1/livestock/egg-harvest': {
        post: {
          tags: ['Livestock'],
          summary: 'Record daily egg harvest and sync inventory',
          requestBody: jsonBody('EggHarvestRequest'),
          responses: { 201: ok('Egg harvest recorded', { $ref: '#/components/schemas/StructuredPayload' }), ...err([400]) },
        },
      },
      '/api/v1/livestock/egg-harvest/history': {
        get: {
          tags: ['Livestock'],
          summary: 'List historical egg harvest logs',
          responses: { 200: ok('Egg harvest history', { type: 'array', items: { $ref: '#/components/schemas/StructuredPayload' } }) },
        },
      },
      '/api/v1/livestock/feeding': {
        post: {
          tags: ['Livestock'],
          summary: 'Log livestock feed ration consumption',
          requestBody: jsonBody('LivestockFeedRequest'),
          responses: { 201: ok('Feeding logged', { $ref: '#/components/schemas/StructuredPayload' }), ...err([400]) },
        },
      },
      '/api/v1/livestock/mortality': {
        post: {
          tags: ['Livestock'],
          summary: 'Record flock mortality event',
          requestBody: jsonBody('MortalityRequest'),
          responses: { 201: ok('Mortality recorded', { $ref: '#/components/schemas/StructuredPayload' }), ...err([400]) },
        },
      },

      // --- Aquaculture ---
      '/api/v1/aquaculture': {
        get: {
          tags: ['Aquaculture'],
          summary: 'Get aquaculture summary (default alias)',
          responses: { 200: ok('Aquaculture summary', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },
      '/api/v1/aquaculture/summary': {
        get: {
          tags: ['Aquaculture'],
          summary: 'Get bio-pond aquaculture KPIs and biomass summary',
          responses: { 200: ok('Aquaculture summary', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },
      '/api/v1/aquaculture/ponds': {
        get: {
          tags: ['Aquaculture'],
          summary: 'List aquaculture ponds and active fish batches',
          responses: { 200: ok('Ponds list', { type: 'array', items: { $ref: '#/components/schemas/StructuredPayload' } }) },
        },
      },
      '/api/v1/aquaculture/water-quality': {
        get: {
          tags: ['Aquaculture'],
          summary: 'Get latest pond water quality telemetry (pH, DO, temp, ammonia)',
          responses: { 200: ok('Water quality readings', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },
      '/api/v1/aquaculture/water-test': {
        post: {
          tags: ['Aquaculture'],
          summary: 'Record manual water quality test sample',
          requestBody: jsonBody('WaterTestRequest'),
          responses: { 201: ok('Water test recorded', { $ref: '#/components/schemas/StructuredPayload' }), ...err([400]) },
        },
      },
      '/api/v1/aquaculture/feeding': {
        post: {
          tags: ['Aquaculture'],
          summary: 'Log aquaculture fish feeding event',
          requestBody: jsonBody('AquacultureFeedRequest'),
          responses: { 201: ok('Fish feeding logged', { $ref: '#/components/schemas/StructuredPayload' }), ...err([400]) },
        },
      },
      '/api/v1/aquaculture/feeding-logs': {
        get: {
          tags: ['Aquaculture'],
          summary: 'List recent aquaculture feeding logs',
          responses: { 200: ok('Feeding logs', { type: 'array', items: { $ref: '#/components/schemas/StructuredPayload' } }) },
        },
      },
      '/api/v1/aquaculture/aeration-schedule': {
        get: {
          tags: ['Aquaculture'],
          summary: 'Get pond aeration and catfish feeding schedule',
          responses: { 200: ok('Aeration schedule', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },

      // --- Circular ---
      '/api/v1/circular': {
        get: {
          tags: ['Circular'],
          summary: 'Get circular economy overview (default alias)',
          responses: { 200: ok('Circular overview', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },
      '/api/v1/circular/overview': {
        get: {
          tags: ['Circular'],
          summary: 'Get BSF bioconversion, compost, and circularity index overview',
          responses: { 200: ok('Circular overview', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },
      '/api/v1/circular/bsf/trays': {
        get: {
          tags: ['Circular'],
          summary: 'List active Black Soldier Fly (BSF) bioconversion trays',
          responses: { 200: ok('BSF trays', { type: 'array', items: { $ref: '#/components/schemas/StructuredPayload' } }) },
        },
      },
      '/api/v1/circular/bsf/feed': {
        post: {
          tags: ['Circular'],
          summary: 'Record organic substrate feeding into BSF trays',
          requestBody: jsonBody('BsfFeedRequest'),
          responses: { 201: ok('BSF feed recorded', { $ref: '#/components/schemas/StructuredPayload' }), ...err([400]) },
        },
      },
      '/api/v1/circular/bsf/harvest': {
        post: {
          tags: ['Circular'],
          summary: 'Record BSF maggot harvest and credit feed inventory',
          requestBody: jsonBody('MaggotHarvestRequest'),
          responses: { 201: ok('Maggot harvest recorded', { $ref: '#/components/schemas/StructuredPayload' }), ...err([400]) },
        },
      },
      '/api/v1/circular/compost/batches': {
        get: {
          tags: ['Circular'],
          summary: 'List compost and bokashi batches',
          responses: { 200: ok('Compost batches', { type: 'array', items: { $ref: '#/components/schemas/StructuredPayload' } }) },
        },
      },
      '/api/v1/circular/compost/piles': {
        get: {
          tags: ['Circular'],
          summary: 'List active thermophilic compost piles',
          responses: { 200: ok('Compost piles', { type: 'array', items: { $ref: '#/components/schemas/StructuredPayload' } }) },
        },
      },
      '/api/v1/circular/compost/temperature-profile': {
        get: {
          tags: ['Circular'],
          summary: 'Get thermophilic compost temperature curve profile',
          responses: { 200: ok('Temperature profile', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },
      '/api/v1/circular/compost/turn': {
        post: {
          tags: ['Circular'],
          summary: 'Record compost pile turning and core temperature reading',
          requestBody: jsonBody('CompostTurnRequest'),
          responses: { 201: ok('Compost turn recorded', { $ref: '#/components/schemas/StructuredPayload' }), ...err([400]) },
        },
      },
      '/api/v1/circular/compost/harvest': {
        post: {
          tags: ['Circular'],
          summary: 'Record finished compost harvest into inventory',
          requestBody: jsonBody('CompostHarvestRequest'),
          responses: { 201: ok('Compost harvest recorded', { $ref: '#/components/schemas/StructuredPayload' }), ...err([400]) },
        },
      },

      // --- Inventory ---
      '/api/v1/inventory': {
        get: {
          tags: ['Inventory'],
          summary: 'List inventory items (default alias)',
          responses: { 200: ok('Inventory items', { type: 'array', items: { $ref: '#/components/schemas/StructuredPayload' } }) },
        },
      },
      '/api/v1/inventory/summary': {
        get: {
          tags: ['Inventory'],
          summary: 'Get inventory stock summary and low-stock counts',
          responses: { 200: ok('Inventory summary', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },
      '/api/v1/inventory/items': {
        get: {
          tags: ['Inventory'],
          summary: 'List all inventory items with storage locations',
          responses: { 200: ok('Inventory items', { type: 'array', items: { $ref: '#/components/schemas/StructuredPayload' } }) },
        },
        post: {
          tags: ['Inventory'],
          summary: 'Create a new inventory item',
          requestBody: jsonBody('CreateInventoryItemRequest'),
          responses: { 201: ok('Inventory item created', { $ref: '#/components/schemas/StructuredPayload' }), ...err([400]) },
        },
      },
      '/api/v1/inventory/items/{id}': {
        get: {
          tags: ['Inventory'],
          summary: 'Get inventory item detail by UUID',
          parameters: idParam('Inventory Item UUID'),
          responses: { 200: ok('Inventory item detail', { $ref: '#/components/schemas/StructuredPayload' }), ...err([404]) },
        },
      },
      '/api/v1/inventory/locations': {
        get: {
          tags: ['Inventory'],
          summary: 'List homestead storage locations',
          responses: { 200: ok('Storage locations', { type: 'array', items: { $ref: '#/components/schemas/StructuredPayload' } }) },
        },
      },
      '/api/v1/inventory/movements': {
        get: {
          tags: ['Inventory'],
          summary: 'List stock ledger movements',
          responses: { 200: ok('Stock movements', { type: 'array', items: { $ref: '#/components/schemas/StructuredPayload' } }) },
        },
        post: {
          tags: ['Inventory'],
          summary: 'Record stock movement (IN, OUT, ADJUSTMENT, TRANSFER)',
          requestBody: jsonBody('StockMovementRequest'),
          responses: { 201: ok('Stock movement recorded', { $ref: '#/components/schemas/StructuredPayload' }), ...err([400, 404]) },
        },
      },

      // --- Resources ---
      '/api/v1/resources': {
        get: {
          tags: ['Resources'],
          summary: 'Get resource overview (default alias)',
          responses: { 200: ok('Resources overview', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },
      '/api/v1/resources/overview': {
        get: {
          tags: ['Resources'],
          summary: 'Get energy, water, and circular nutrient resource overview',
          responses: { 200: ok('Resources overview', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },
      '/api/v1/resources/flows': {
        get: {
          tags: ['Resources'],
          summary: 'List closed-loop inter-zone resource flows',
          responses: { 200: ok('Resource flows', { type: 'array', items: { $ref: '#/components/schemas/StructuredPayload' } }) },
        },
      },
      '/api/v1/resources/flows/{id}': {
        get: {
          tags: ['Resources'],
          summary: 'Get resource flow log detail by ID',
          parameters: idParam('Flow UUID'),
          responses: { 200: ok('Resource flow detail', { $ref: '#/components/schemas/StructuredPayload' }), ...err([404]) },
        },
      },
      '/api/v1/resource-flows': {
        get: {
          tags: ['Resources'],
          summary: 'List resource flows (direct alias)',
          responses: { 200: ok('Resource flows', { type: 'array', items: { $ref: '#/components/schemas/StructuredPayload' } }) },
        },
      },
      '/api/v1/resource-flows/{id}': {
        get: {
          tags: ['Resources'],
          summary: 'Get resource flow detail (direct alias)',
          parameters: idParam('Flow UUID'),
          responses: { 200: ok('Resource flow detail', { $ref: '#/components/schemas/StructuredPayload' }), ...err([404]) },
        },
      },

      // --- Operational Activities (Homestead Tasks / Work Orders) ---
      '/api/v1/activities': {
        get: {
          tags: ['Activities'],
          summary: 'Get homestead operational activities summary (default alias)',
          responses: { 200: ok('Operational activities summary', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },
      '/api/v1/activities/summary': {
        get: {
          tags: ['Activities'],
          summary: 'Get homestead work-order & schedule summary',
          responses: { 200: ok('Operational activities summary', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },
      '/api/v1/activities/tasks': {
        get: {
          tags: ['Activities'],
          summary: 'List operational homestead tasks / work orders',
          responses: { 200: ok('Tasks list', { type: 'array', items: { $ref: '#/components/schemas/StructuredPayload' } }) },
        },
        post: {
          tags: ['Activities'],
          summary: 'Create a new homestead operational task',
          requestBody: jsonBody('CreateTaskRequest'),
          responses: { 201: ok('Task created', { $ref: '#/components/schemas/StructuredPayload' }), ...err([400]) },
        },
      },
      '/api/v1/activities/tasks/{id}': {
        get: {
          tags: ['Activities'],
          summary: 'Get single operational task by ID',
          parameters: idParam('Task UUID'),
          responses: { 200: ok('Task detail', { $ref: '#/components/schemas/StructuredPayload' }), ...err([404]) },
        },
      },
      '/api/v1/activities/tasks/{id}/toggle': {
        patch: {
          tags: ['Activities'],
          summary: 'Toggle task completed/pending state',
          parameters: idParam('Task UUID'),
          responses: { 200: ok('Task updated', { $ref: '#/components/schemas/StructuredPayload' }), ...err([404]) },
        },
      },

      // --- Intelligence ---
      '/api/v1/intelligence': {
        get: {
          tags: ['Intelligence'],
          summary: 'Get autonomy scores (default alias)',
          responses: { 200: ok('Autonomy scores', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },
      '/api/v1/intelligence/autonomy': {
        get: {
          tags: ['Intelligence'],
          summary: 'Get homestead autonomy pillar scores',
          responses: { 200: ok('Autonomy scores', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },
      '/api/v1/intelligence/recommendations': {
        get: {
          tags: ['Intelligence'],
          summary: 'List ecological AI recommendations',
          responses: { 200: ok('Recommendations', { type: 'array', items: { $ref: '#/components/schemas/StructuredPayload' } }) },
        },
      },
      '/api/v1/intelligence/recommendations/{id}/apply': {
        post: {
          tags: ['Intelligence'],
          summary: 'Mark an AI recommendation as applied',
          parameters: idParam('Recommendation UUID'),
          responses: { 200: ok('Recommendation applied', { $ref: '#/components/schemas/StructuredPayload' }), ...err([404]) },
        },
      },
      '/api/v1/intelligence/recommendations/{id}/dismiss': {
        post: {
          tags: ['Intelligence'],
          summary: 'Dismiss an AI recommendation',
          parameters: idParam('Recommendation UUID'),
          responses: { 200: ok('Recommendation dismissed', { $ref: '#/components/schemas/StructuredPayload' }), ...err([404]) },
        },
      },
      '/api/v1/intelligence/insights': {
        get: {
          tags: ['Intelligence'],
          summary: 'List AI insights (alias of recommendations)',
          responses: { 200: ok('AI insights', { type: 'array', items: { $ref: '#/components/schemas/StructuredPayload' } }) },
        },
      },
      '/api/v1/intelligence/insights/{id}/apply': {
        post: {
          tags: ['Intelligence'],
          summary: 'Apply an AI insight (alias)',
          parameters: idParam('Insight UUID'),
          responses: { 200: ok('Insight applied', { $ref: '#/components/schemas/StructuredPayload' }), ...err([404]) },
        },
      },
      '/api/v1/intelligence/insights/{id}/dismiss': {
        post: {
          tags: ['Intelligence'],
          summary: 'Dismiss an AI insight (alias)',
          parameters: idParam('Insight UUID'),
          responses: { 200: ok('Insight dismissed', { $ref: '#/components/schemas/StructuredPayload' }), ...err([404]) },
        },
      },
      '/api/v1/intelligence/diagnose': {
        get: {
          tags: ['Intelligence'],
          summary: 'Run rule-based plant health diagnosis via query parameters',
          parameters: [
            { name: 'crop', in: 'query', required: false, schema: { type: 'string', example: 'Pakcoy' } },
            { name: 'symptoms', in: 'query', required: false, schema: { type: 'string' } },
          ],
          responses: { 200: ok('Diagnosis result', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
        post: {
          tags: ['Intelligence'],
          summary: 'Run plant health diagnosis from structured observation payload',
          requestBody: jsonBody('PlantDiagnosisRequest'),
          responses: { 200: ok('Diagnosis result', { $ref: '#/components/schemas/StructuredPayload' }), ...err([400]) },
        },
      },
      '/api/v1/intelligence/rules': {
        get: {
          tags: ['Intelligence'],
          summary: 'List ecological decision rules and alert thresholds',
          responses: { 200: ok('Ecological rules', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },
      '/api/v1/intelligence/query': {
        post: {
          tags: ['Intelligence'],
          summary: 'Query Tia AI assistant with homestead telemetry context',
          requestBody: jsonBody('IntelligenceQueryRequest'),
          responses: { 200: ok('Assistant response', { $ref: '#/components/schemas/StructuredPayload' }), ...err([400]) },
        },
      },
      '/api/v1/intelligence/forecast': {
        get: {
          tags: ['Intelligence'],
          summary: 'Get local highland weather and solar irradiance forecast',
          responses: { 200: ok('Weather forecast', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },
      '/api/v1/intelligence/audit': {
        get: {
          tags: ['Intelligence'],
          summary: 'Export serialized ecological autonomy audit report',
          responses: { 200: ok('Autonomy audit report', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },

      // --- Energy, Water & Telemetry ---
      '/api/v1/energy-water': {
        get: {
          tags: ['Energy & Water'],
          summary: 'Get live microgrid and cistern snapshot (default alias)',
          responses: { 200: ok('Live snapshot', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },
      '/api/v1/energy-water/live': {
        get: {
          tags: ['Energy & Water'],
          summary: 'Get live solar, battery BMS, and water cistern snapshot',
          responses: { 200: ok('Live snapshot', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },
      '/api/v1/energy-water/historical': {
        get: {
          tags: ['Energy & Water'],
          summary: 'Get historical energy and water telemetry series',
          responses: { 200: ok('Historical telemetry', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },
      '/api/v1/energy-water/policy': {
        get: {
          tags: ['Energy & Water'],
          summary: 'Get persisted microgrid dispatch policy',
          responses: { 200: ok('Dispatch policy', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
        put: {
          tags: ['Energy & Water'],
          summary: 'Update and persist microgrid dispatch policy',
          requestBody: jsonBody('DispatchPolicyRequest'),
          responses: { 200: ok('Dispatch policy updated', { $ref: '#/components/schemas/StructuredPayload' }), ...err([400]) },
        },
        post: {
          tags: ['Energy & Water'],
          summary: 'Update microgrid dispatch policy (POST alias)',
          requestBody: jsonBody('DispatchPolicyRequest'),
          responses: { 200: ok('Dispatch policy updated', { $ref: '#/components/schemas/StructuredPayload' }), ...err([400]) },
        },
      },
      '/api/v1/energy-water/dump-load': {
        get: {
          tags: ['Energy & Water'],
          summary: 'Get solar excess dump-load routing status',
          responses: { 200: ok('Dump-load status', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },
      '/api/v1/energy-water/dump-load/status': {
        get: {
          tags: ['Energy & Water'],
          summary: 'Get solar excess dump-load routing status (alias)',
          responses: { 200: ok('Dump-load status', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },
      '/api/v1/energy-water/ingest': {
        post: {
          tags: ['Energy & Water'],
          summary: 'Ingest manual or sensor telemetry reading',
          requestBody: jsonBody('TelemetryIngestRequest'),
          responses: { 201: ok('Telemetry ingested', { $ref: '#/components/schemas/StructuredPayload' }), ...err([400]) },
        },
      },
      '/api/v1/energy-water/stream': {
        get: {
          tags: ['Energy & Water'],
          summary: 'Subscribe to real-time SSE microgrid telemetry stream',
          responses: { 200: sseResponse },
        },
      },
      '/api/v1/energy-water/gateway/status': {
        get: {
          tags: ['Energy & Water'],
          summary: 'Get IoT hardware gateway protocol parser status',
          responses: { 200: ok('Gateway status', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },
      '/api/v1/energy-water/gateway/ingest': {
        post: {
          tags: ['Energy & Water'],
          summary: 'Parse and ingest raw Modbus PZEM or Atlas Scientific sensor frames',
          requestBody: jsonBody('GatewayIngestRequest'),
          responses: { 200: ok('Frame ingested', { $ref: '#/components/schemas/StructuredPayload' }), ...err([400]) },
        },
      },
      '/api/v1/energy-water/telemetry/live': {
        get: {
          tags: ['Energy & Water'],
          summary: 'Get live telemetry snapshot (alias)',
          responses: { 200: ok('Live telemetry', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },
      '/api/v1/energy-water/telemetry/history': {
        get: {
          tags: ['Energy & Water'],
          summary: 'Get historical telemetry series (alias)',
          responses: { 200: ok('Historical telemetry', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },
      '/api/v1/energy-water/telemetry/ingest': {
        post: {
          tags: ['Energy & Water'],
          summary: 'Ingest telemetry reading (alias)',
          requestBody: jsonBody('TelemetryIngestRequest'),
          responses: { 201: ok('Telemetry ingested', { $ref: '#/components/schemas/StructuredPayload' }), ...err([400]) },
        },
      },
      '/api/v1/energy-water/telemetry/stream': {
        get: {
          tags: ['Energy & Water'],
          summary: 'Subscribe to SSE telemetry stream (alias)',
          responses: { 200: sseResponse },
        },
      },
      '/api/v1/telemetry': {
        get: {
          tags: ['Energy & Water'],
          summary: 'Get live telemetry snapshot (root telemetry alias)',
          responses: { 200: ok('Live telemetry', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },
      '/api/v1/telemetry/live': {
        get: {
          tags: ['Energy & Water'],
          summary: 'Get live telemetry snapshot',
          responses: { 200: ok('Live telemetry', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },
      '/api/v1/telemetry/stream': {
        get: {
          tags: ['Energy & Water'],
          summary: 'Subscribe to real-time SSE telemetry stream',
          responses: { 200: sseResponse },
        },
      },
      '/api/v1/telemetry/historical': {
        get: {
          tags: ['Energy & Water'],
          summary: 'Get historical telemetry series',
          responses: { 200: ok('Historical telemetry', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },
      '/api/v1/telemetry/policy': {
        get: {
          tags: ['Energy & Water'],
          summary: 'Get microgrid dispatch policy',
          responses: { 200: ok('Dispatch policy', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
        put: {
          tags: ['Energy & Water'],
          summary: 'Update microgrid dispatch policy',
          requestBody: jsonBody('DispatchPolicyRequest'),
          responses: { 200: ok('Dispatch policy updated', { $ref: '#/components/schemas/StructuredPayload' }), ...err([400]) },
        },
      },
      '/api/v1/telemetry/ingest': {
        post: {
          tags: ['Energy & Water'],
          summary: 'Ingest telemetry reading',
          requestBody: jsonBody('TelemetryIngestRequest'),
          responses: { 201: ok('Telemetry ingested', { $ref: '#/components/schemas/StructuredPayload' }), ...err([400]) },
        },
      },
      '/api/v1/telemetry/dump-load': {
        get: {
          tags: ['Energy & Water'],
          summary: 'Get dump-load status',
          responses: { 200: ok('Dump-load status', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },

      // --- Events ---
      '/api/v1/events/audit': {
        get: {
          tags: ['Events'],
          summary: 'Retrieve recent domain event bus audit entries',
          parameters: [
            { name: 'limit', in: 'query', required: false, schema: { type: 'integer', minimum: 1, default: 50 } },
          ],
          responses: { 200: ok('Event bus audit log', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },
      '/api/v1/events/alerts': {
        get: {
          tags: ['Events'],
          summary: 'Retrieve recent telemetry threshold alerts',
          responses: { 200: ok('Telemetry alert history', { $ref: '#/components/schemas/StructuredPayload' }) },
        },
      },
    },
  };
}

export default buildOpenApi;
