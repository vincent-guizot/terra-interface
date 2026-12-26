import { Router } from 'express';
import authRouter from '../../modules/auth/auth.router.js';
import homesteadsRouter from '../../modules/homesteads/homesteads.router.js';
import zonesRouter, { buildingsRouter } from '../../modules/zones/zones.router.js';
import batchesRouter from '../../modules/batches/batches.router.js';
import catalogRouter, { productsRouter, unitsRouter } from '../../modules/catalog/catalog.router.js';
import productionRouter from '../../modules/production/production.router.js';
import cultivationRouter from '../../modules/cultivation/cultivation.router.js';
import livestockRouter from '../../modules/livestock/livestock.router.js';
import aquacultureRouter from '../../modules/aquaculture/aquaculture.router.js';
import circularRouter from '../../modules/circular/circular.router.js';
import inventoryRouter from '../../modules/inventory/inventory.router.js';
import resourcesRouter, { resourceFlowsRouter } from '../../modules/resources/resources.router.js';
import activitiesRouter from '../../modules/activities/activities.router.js';
import intelligenceRouter from '../../modules/intelligence/intelligence.router.js';
import energyWaterRouter, { telemetryRouter } from '../../modules/energy-water/energy-water.router.js';
import { universalBatchRouter } from '../../modules/universal-batch/universal-batch.router.js';
import { spatialRouter } from '../../modules/spatial/spatial.router.js';
import { eventsRouter } from '../../common/events/events.router.js';
import dashboardRouter from '../../modules/dashboard/dashboard.router.js';
import notificationsRouter from '../../modules/notifications/notifications.router.js';

const router = Router();

// Platform & Cross-Cutting Endpoints
router.use('/auth', authRouter);
router.use('/universal-batches', universalBatchRouter);
router.use('/spatial', spatialRouter);
router.use('/events', eventsRouter);
router.use('/dashboard', dashboardRouter);
router.use('/notifications', notificationsRouter);

// Domain Modules & Compatibility Mounts
router.use('/homesteads', homesteadsRouter);
router.use('/zones', zonesRouter);
router.use('/buildings', buildingsRouter);
router.use('/batches', batchesRouter);
router.use('/catalog', catalogRouter);
router.use('/products', productsRouter);
router.use('/units', unitsRouter);
router.use('/production', productionRouter);
router.use('/cultivation', cultivationRouter);
router.use('/livestock', livestockRouter);
router.use('/aquaculture', aquacultureRouter);
router.use('/circular', circularRouter);
router.use('/inventory', inventoryRouter);
router.use('/resources', resourcesRouter);
router.use('/resource-flows', resourceFlowsRouter);
router.use('/activities', activitiesRouter);
router.use('/intelligence', intelligenceRouter);
router.use('/energy-water', energyWaterRouter);
router.use('/telemetry', telemetryRouter);

export default router;
