import { Router } from 'express';
import v1Router from './v1/index.js';
import observabilityRouter from '../observability/observability.router.js';

const router = Router();

// Observability endpoints (/api/health, /api/version, /api/public, /api/monitoring, /api/activities)
router.use('/', observabilityRouter);

// Version 1 API routes
router.use('/v1', v1Router);
export default router;
