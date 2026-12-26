import { Router } from 'express';
import catalogController from './catalog.controller.js';

const router = Router();
router.get('/units', catalogController.getMeasurementUnits);
router.post('/units/convert', catalogController.convertUnit);
router.get('/products', catalogController.getProducts);
router.post('/products', catalogController.createProduct);
router.get('/', catalogController.getProducts);

export const productsRouter = Router();
productsRouter.get('/', catalogController.getProducts);

export const unitsRouter = Router();
unitsRouter.get('/', catalogController.getMeasurementUnits);

export default router;
