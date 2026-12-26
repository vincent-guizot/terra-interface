import { SpatialService } from './spatial.service.js';
import { prisma } from '../../prisma/prisma.service.js';
import { sendSuccess } from '../../utils/response.js';

const spatialService = new SpatialService(prisma);

export async function getZones(_req, res, next) {
  try {
    const zones = await spatialService.getZones();
    return sendSuccess(res, zones);
  } catch (err) {
    return next(err);
  }
}

export async function getZoneByCode(req, res, next) {
  try {
    const zone = await spatialService.getZoneByCode(req.params.code);
    return sendSuccess(res, zone);
  } catch (err) {
    return next(err);
  }
}

export async function getHomesteadCanonical(_req, res, next) {
  try {
    const canonical = await spatialService.getHomesteadCanonical();
    return sendSuccess(res, canonical);
  } catch (err) {
    return next(err);
  }
}

export default {
  getZones,
  getZoneByCode,
  getHomesteadCanonical,
};
