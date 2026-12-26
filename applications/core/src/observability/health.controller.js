import { query, dbMode } from '../config/database.js';
import env from '../config/env.js';
import { sendSuccess, sendError } from '../utils/response.js';

export async function getHealth(req, res) {
  let dbStatus = 'disconnected';
  let isHealthy = false;
  let dbError = null;
  try {
    const pingRes = await query('SELECT 1 AS alive');
    if (pingRes.rows?.[0]?.alive === 1) {
      dbStatus = 'connected';
      isHealthy = true;
    }
  } catch {
    dbStatus = 'disconnected';
    dbError = 'Database connection unavailable';
    isHealthy = false;
  }

  const healthPayload = {
    status: isHealthy ? 'healthy' : 'degraded',
    application: env.APP_NAME,
    version: env.APP_VERSION,
    environment: env.NODE_ENV,
    homestead: "Vincent's Farm (300 m² Master Plan)",
    database: {
      status: dbStatus,
      mode: dbMode,
      ...(dbError && { error: dbError }),
    },
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  };

  if (!isHealthy) {
    return sendError(res, 503, 'Service degraded: database connection unavailable', 'SERVICE_UNAVAILABLE', healthPayload);
  }
  return sendSuccess(res, healthPayload, 'Service is healthy', 200);
}

export default {
  getHealth,
};
