import { Router } from 'express';
import prisma from '../prisma/prisma.service.js';
import { dbMode, query } from '../config/database.js';
import env from '../config/env.js';
import { authenticate, requireRoles } from '../middlewares/auth.js';
import { sendPaginated, sendSuccess } from '../utils/response.js';
import healthController from '../controllers/healthController.js';

const router = Router();

router.get('/health', healthController.getHealth);

router.get('/version', (_req, res) => {
  return sendSuccess(
    res,
    {
      service: env.APP_NAME,
      version: env.APP_VERSION,
      environment: env.NODE_ENV,
      nodeVersion: process.version,
      timestamp: new Date().toISOString(),
    },
    'Service version retrieved successfully',
  );
});

router.get('/public', (_req, res) => {
  return sendSuccess(
    res,
    {
      name: 'Terra Interface',
      service: env.APP_NAME,
      version: env.APP_VERSION,
      homestead: "Vincent's Farm (300 m² Master Plan)",
      apiPrefix: env.API_PREFIX,
      docsUrl: '/api/docs',
      openApiUrl: '/api/docs.json',
      timestamp: new Date().toISOString(),
    },
    'Public platform metadata retrieved successfully',
  );
});

router.get('/monitoring', authenticate, requireRoles('ADMIN'), async (_req, res, next) => {
  try {
    let dbStatus = 'up';
    try {
      await query('SELECT 1 AS alive');
    } catch {
      dbStatus = 'down';
    }

    const [users, homesteads, zones, batches, inventoryItems, telemetryReadings, workOrders, activityLogs] =
      await Promise.all([
        prisma.user.count(),
        prisma.homestead.count(),
        prisma.zone.count(),
        prisma.batch.count(),
        prisma.inventoryItem.count(),
        prisma.telemetryReading.count(),
        prisma.workOrder.count(),
        prisma.activityLog.count(),
      ]);

    const mem = process.memoryUsage();
    return sendSuccess(
      res,
      {
        status: dbStatus === 'up' ? 'healthy' : 'degraded',
        uptimeSeconds: Math.floor(process.uptime()),
        database: {
          status: dbStatus,
          mode: dbMode,
          counts: {
            users,
            homesteads,
            zones,
            batches,
            inventoryItems,
            telemetryReadings,
            workOrders,
            activityLogs,
          },
        },
        memory: {
          rssMb: Math.round(mem.rss / 1024 / 1024),
          heapUsedMb: Math.round(mem.heapUsed / 1024 / 1024),
          heapTotalMb: Math.round(mem.heapTotal / 1024 / 1024),
        },
        timestamp: new Date().toISOString(),
      },
      'Monitoring metrics retrieved successfully',
    );
  } catch (err) {
    return next(err);
  }
});

router.get('/activities', authenticate, requireRoles('ADMIN'), async (req, res, next) => {
  try {
    const page = Math.max(1, Number.parseInt(String(req.query.page || '1'), 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(String(req.query.limit || '20'), 10) || 20));
    const skip = (page - 1) * limit;

    const [rows, total] = await Promise.all([
      prisma.activityLog.findMany({
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.activityLog.count(),
    ]);

    return sendPaginated(res, rows, { page, limit, total }, 'Activity logs retrieved successfully');
  } catch (err) {
    return next(err);
  }
});

export default router;
