import { Router } from 'express';
import universalBatchController from './universal-batch.controller.js';

export const universalBatchRouter = Router();

universalBatchRouter.get('/', universalBatchController.findAll);
universalBatchRouter.get('/form-options', universalBatchController.getFormOptions);
universalBatchRouter.get('/:id', universalBatchController.findOne);
universalBatchRouter.post('/', universalBatchController.create);
universalBatchRouter.patch('/:id/transition', universalBatchController.transitionStatus);
universalBatchRouter.post('/:id/events', universalBatchController.recordEvent);
universalBatchRouter.post('/:id/outputs', universalBatchController.addOutput);

export default universalBatchRouter;
