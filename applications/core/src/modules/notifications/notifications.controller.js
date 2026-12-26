import * as notificationsService from './notifications.service.js';
import { sendSuccess } from '../../utils/response.js';

export async function listNotifications(req, res, next) {
  try {
    const data = await notificationsService.listNotifications({
      unreadOnly: req.query.unread === 'true',
    });
    return sendSuccess(res, data, 'Notifications retrieved');
  } catch (err) {
    return next(err);
  }
}

export async function markAllRead(_req, res, next) {
  try {
    const data = await notificationsService.markAllRead();
    return sendSuccess(res, data, 'All notifications marked as read');
  } catch (err) {
    return next(err);
  }
}

export async function markRead(req, res, next) {
  try {
    const data = await notificationsService.markRead(req.params.id);
    return sendSuccess(res, data, 'Notification marked as read');
  } catch (err) {
    return next(err);
  }
}

export default {
  listNotifications,
  markAllRead,
  markRead,
};
