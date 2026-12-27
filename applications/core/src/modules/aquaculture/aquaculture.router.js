import { Router } from 'express';
import aquacultureController from './aquaculture.controller.js';

const router = Router();
router.get('/summary', aquacultureController.getSummary);
router.get('/ponds', aquacultureController.getPonds);
router.get('/water-quality', aquacultureController.getWaterQuality);
router.post('/water-test', aquacultureController.recordWaterTest);
router.post('/feeding', aquacultureController.recordFeeding);
router.get('/feeding-logs', aquacultureController.getFeedingLogs);
router.get('/aeration-schedule', aquacultureController.getAerationSchedule);
router.get('/', aquacultureController.getSummary);

export default router;
