import { Router } from 'express';
import spatialController from './spatial.controller.js';

export const spatialRouter = Router();

spatialRouter.get('/zones', spatialController.getZones);
spatialRouter.get('/zones/:code', spatialController.getZoneByCode);
spatialRouter.get('/canonical', spatialController.getHomesteadCanonical);

export default spatialRouter;
