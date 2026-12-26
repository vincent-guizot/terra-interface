import { Router } from 'express';
import cultivationController from './cultivation.controller.js';

const router = Router();
router.get('/summary', cultivationController.getSummary);
router.get('/microgreens/calibration', cultivationController.getMicrogreenCalibration);
router.get('/catalog', cultivationController.getCatalog);
router.post('/catalog', cultivationController.createCropVariety);
router.get('/batches/active', cultivationController.getActiveBatches);
router.post('/nutrient-dosing', cultivationController.calculateNutrientDosing);
router.get('/', cultivationController.getSummary);

export default router;
