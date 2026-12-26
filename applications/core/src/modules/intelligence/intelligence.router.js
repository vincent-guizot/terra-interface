import { Router } from 'express';
import intelligenceController from './intelligence.controller.js';

const router = Router();
router.get('/autonomy', intelligenceController.getAutonomyScores);
router.get('/recommendations', intelligenceController.getInsights);
router.post('/recommendations/:id/apply', intelligenceController.applyRecommendation);
router.post('/recommendations/:id/dismiss', intelligenceController.dismissRecommendation);
router.get('/insights', intelligenceController.getInsights);
router.post('/insights/:id/apply', intelligenceController.applyRecommendation);
router.post('/insights/:id/dismiss', intelligenceController.dismissRecommendation);
router.get('/diagnose', intelligenceController.diagnosePlant);
router.post('/diagnose', intelligenceController.diagnosePlantFromBody);
router.post('/query', intelligenceController.processQuery);
router.get('/forecast', intelligenceController.getForecast);
router.get('/rules', intelligenceController.getRules);
router.get('/audit', intelligenceController.exportChatAudit);
router.get('/', intelligenceController.getAutonomyScores);

export default router;
