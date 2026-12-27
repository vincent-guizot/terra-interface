import { Router } from 'express';
import livestockController from './livestock.controller.js';

const router = Router();
router.get('/summary', livestockController.getSummary);
router.get('/animals', livestockController.getAnimals);
router.post('/egg-harvest', livestockController.recordEggHarvest);
router.get('/egg-harvest/history', livestockController.getEggHarvestHistory);
router.post('/feeding', livestockController.recordFeeding);
router.post('/mortality', livestockController.recordMortality);
router.get('/', livestockController.getSummary);

export default router;
