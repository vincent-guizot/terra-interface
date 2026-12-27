import { Router } from 'express';
import { eventAuditLogger } from './event-audit-logger.js';
import { telemetryAlertHistory } from './listeners/telemetry-alert.listener.js';
import { sendSuccess } from '../../utils/response.js';

export const eventsRouter = Router();

eventsRouter.get('/audit', (req, res) => {
  const limit = req.query.limit ? parseInt(req.query.limit, 10) : 50;
  const logs = eventAuditLogger.getAuditLog(limit);
  sendSuccess(res, { total: logs.length, events: logs });
});

eventsRouter.get('/alerts', (_req, res) => {
  sendSuccess(res, { total: telemetryAlertHistory.length, alerts: telemetryAlertHistory });
});
