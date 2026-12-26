import { Router } from 'express';
import notificationsController from './notifications.controller.js';

const router = Router();

router.get('/', notificationsController.listNotifications);
router.post('/read-all', notificationsController.markAllRead);
router.post('/:id/read', notificationsController.markRead);

export default router;
