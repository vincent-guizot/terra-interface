import { SpatialService } from './spatial.service.js';
import { prisma } from '../../prisma/prisma.service.js';
import { sendSuccess } from '../../utils/response.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

const spatialService = new SpatialService(prisma);

export const getZones = asyncHandler(async (_req, res) => sendSuccess(res, await spatialService.getZones()));

export const getZoneByCode = asyncHandler(async (req, res) =>
  sendSuccess(res, await spatialService.getZoneByCode(req.params.code)),
);

export const getHomesteadCanonical = asyncHandler(async (_req, res) =>
  sendSuccess(res, await spatialService.getHomesteadCanonical()),
);

export default { getZones, getZoneByCode, getHomesteadCanonical };
