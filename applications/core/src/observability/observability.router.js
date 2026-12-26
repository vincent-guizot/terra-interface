import { Router } from 'express';
import { authenticate, requireRoles } from '../middlewares/auth.js';
import healthController from './health.controller.js';
import observabilityController from './observability.controller.js';

const router = Router();

router.get('/health', healthController.getHealth);
router.get('/version', observabilityController.getVersion);
router.get('/public', observabilityController.getPublicMetadata);
router.get('/monitoring', authenticate, requireRoles('ADMIN'), observabilityController.getMonitoring);
router.get('/activities', authenticate, requireRoles('ADMIN'), observabilityController.getActivityLogs);

export default router;
