import * as notificationsService from './notifications.service.js';
import { sendSuccess } from '../../utils/response.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const listNotifications = asyncHandler(async (req, res) => {
  const data = await notificationsService.listNotifications({
    unreadOnly: req.query.unread === 'true',
  });
  return sendSuccess(res, data, 'Notifications retrieved');
});

export const markAllRead = asyncHandler(async (_req, res) => {
  const data = await notificationsService.markAllRead();
  return sendSuccess(res, data, 'All notifications marked as read');
});

export const markRead = asyncHandler(async (req, res) => {
  const data = await notificationsService.markRead(req.params.id);
  return sendSuccess(res, data, 'Notification marked as read');
});

export default { listNotifications, markAllRead, markRead };
