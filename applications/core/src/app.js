import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';
import env from './config/env.js';
import corsOptions from './config/cors.js';
import requestIdMiddleware from './middlewares/requestId.js';
import apiRateLimiter from './middlewares/rateLimiter.js';
import notFoundHandler from './middlewares/notFoundHandler.js';
import errorHandler from './middlewares/errorHandler.js';
import healthController from './observability/health.controller.js';
import apiRoutes from './routes/index.js';
import { buildOpenApi } from './docs/openapi.js';
import { registerInventoryEventListener } from './common/events/listeners/inventory-event.listener.js';
import { registerTelemetryAlertListener } from './common/events/listeners/telemetry-alert.listener.js';
import { sendSuccess } from './utils/response.js';

registerInventoryEventListener();
registerTelemetryAlertListener();

// 1. Initialize Express application
export const app = express();
app.disable('x-powered-by');

// 2. Trust reverse proxies (important for rate limiter & client IP accuracy)
app.set('trust proxy', 1);

// 3. Request ID tracing middleware
app.use(requestIdMiddleware);

// 4. Security headers with Helmet
app.use(helmet({
  contentSecurityPolicy: false,
  // Permit frontend dev tools and SSE streams
  crossOriginEmbedderPolicy: false,
}));

// 5. CORS configuration
app.use(cors(corsOptions));

// 6. Body parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// 7. Request Logging with Morgan
if (env.isDevelopment && !env.isTest) {
  app.use(morgan('dev'));
} else if (!env.isTest) {
  app.use(morgan('combined'));
}

// 8. Swagger / OpenAPI Documentation
if (env.SWAGGER_ENABLED) {
  const openApiDoc = buildOpenApi();
  app.get('/api/docs.json', (_req, res) => res.json(openApiDoc));
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openApiDoc));
}

// 9. Rate Limiting Middleware
app.use('/api', apiRateLimiter);

// 10. Root Health alias (GET /health)
app.get('/health', healthController.getHealth);

// 11. API Routes (Observability at /api/* and Domain APIs at /api/v1/*)
app.use('/api', apiRoutes);

// Root informational endpoint
app.get('/', (_req, res) => {
  sendSuccess(res, {
    application: env.APP_NAME,
    version: env.APP_VERSION,
    homestead: "Vincent's Farm (300 m² Master Plan)",
    docs: '/api/docs',
    health: '/api/health',
    timestamp: new Date().toISOString(),
  });
});

// 12. 404 Route Not Found Handler
app.use(notFoundHandler);

// 13. Centralized Error Handler (must be registered last)
app.use(errorHandler);

// app.js exports the configured Express app and NEVER calls app.listen()
export default app;
