import { Router } from 'express';
import inventoryController from './inventory.controller.js';

const router = Router();
router.get('/summary', inventoryController.getSummary);
router.get('/items', inventoryController.getItems);
router.post('/items', inventoryController.createItem);
router.get('/items/:id', inventoryController.getItemById);
router.get('/locations', inventoryController.getLocations);
router.post('/movements', inventoryController.recordStockMovement);
router.get('/movements', inventoryController.getMovements);
router.get('/', inventoryController.getItems);

export default router;
