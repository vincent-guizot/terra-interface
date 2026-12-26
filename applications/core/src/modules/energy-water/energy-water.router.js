import { Router } from 'express';
import energyWaterController from './energy-water.controller.js';

const router = Router();
router.get('/live', energyWaterController.getLiveSnapshot);
router.get('/historical', energyWaterController.getHistorical);
router.get('/policy', energyWaterController.getDispatchPolicy);
router.put('/policy', energyWaterController.updateDispatchPolicy);
router.post('/policy', energyWaterController.updateDispatchPolicy);
router.get('/dump-load', energyWaterController.getDumpLoadStatus);
router.get('/dump-load/status', energyWaterController.getDumpLoadStatus);
router.post('/ingest', energyWaterController.ingestTelemetry);
router.get('/stream', energyWaterController.streamTelemetry);
router.get('/gateway/status', energyWaterController.getGatewayStatus);
router.post('/gateway/ingest', energyWaterController.ingestGatewayMessage);
router.get('/telemetry/live', energyWaterController.getLiveSnapshot);
router.get('/telemetry/history', energyWaterController.getHistorical);
router.post('/telemetry/ingest', energyWaterController.ingestTelemetry);
router.get('/telemetry/stream', energyWaterController.streamTelemetry);
router.get('/', energyWaterController.getLiveSnapshot);

export const telemetryRouter = Router();
telemetryRouter.get('/live', energyWaterController.getLiveSnapshot);
telemetryRouter.get('/stream', energyWaterController.streamTelemetry);
telemetryRouter.get('/historical', energyWaterController.getHistorical);
telemetryRouter.get('/policy', energyWaterController.getDispatchPolicy);
telemetryRouter.put('/policy', energyWaterController.updateDispatchPolicy);
telemetryRouter.post('/ingest', energyWaterController.ingestTelemetry);
telemetryRouter.get('/dump-load', energyWaterController.getDumpLoadStatus);
telemetryRouter.get('/', energyWaterController.getLiveSnapshot);

export default router;
