import { Router } from 'express';
import circularController from './circular.controller.js';

const router = Router();
router.get('/overview', circularController.getOverview);
router.get('/bsf/trays', circularController.getBsfTrays);
router.post('/bsf/feed', circularController.recordBsfFeed);
router.post('/bsf/harvest', circularController.recordMaggotHarvest);
router.get('/compost/batches', circularController.getCompostBatches);
router.get('/compost/piles', circularController.getCompostBatches);
router.get('/compost/temperature-profile', circularController.getThermophilicProfile);
router.post('/compost/turn', circularController.recordCompostTurn);
router.post('/compost/harvest', circularController.recordCompostHarvest);
router.get('/', circularController.getOverview);

export default router;
