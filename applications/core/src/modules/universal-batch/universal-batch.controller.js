import { UniversalBatchService } from './universal-batch.service.js';
import { prisma } from '../../prisma/prisma.service.js';
import { sendSuccess, sendCreated } from '../../utils/response.js';
import { validateBatchTransitionPayload } from './universal-batch.validator.js';

const universalBatchService = new UniversalBatchService(prisma);

export async function findAll(req, res, next) {
  try {
    const { domain, status } = req.query;
    const batches = await universalBatchService.findAll(domain, status);
    return sendSuccess(res, batches);
  } catch (err) {
    return next(err);
  }
}

export async function getFormOptions(_req, res, next) {
  try {
    const [zones, items] = await Promise.all([
      prisma.zone.findMany({
        select: { id: true, name: true, homesteadId: true },
        orderBy: { name: 'asc' },
      }),
      prisma.inventoryItem.findMany({
        select: {
          id: true,
          name: true,
          sku: true,
          unit: true,
          homesteadId: true,
          location: { select: { name: true } },
        },
        orderBy: { name: 'asc' },
      }),
    ]);
    return sendSuccess(res, { zones, items });
  } catch (err) {
    return next(err);
  }
}

export async function findOne(req, res, next) {
  try {
    const batch = await universalBatchService.findOne(req.params.id);
    return sendSuccess(res, batch);
  } catch (err) {
    return next(err);
  }
}

export async function create(req, res, next) {
  try {
    const created = await universalBatchService.create(req.body);
    return sendCreated(res, created);
  } catch (err) {
    return next(err);
  }
}

export async function transitionStatus(req, res, next) {
  try {
    const { newStatus, reason } = validateBatchTransitionPayload(req.body);
    const updated = await universalBatchService.transitionStatus(req.params.id, newStatus, reason);
    return sendSuccess(res, updated);
  } catch (err) {
    return next(err);
  }
}

export async function recordEvent(req, res, next) {
  try {
    const event = await universalBatchService.recordEvent(req.params.id, req.body);
    return sendCreated(res, event);
  } catch (err) {
    return next(err);
  }
}

export async function addOutput(req, res, next) {
  try {
    const output = await universalBatchService.addOutput(req.params.id, req.body);
    return sendCreated(res, output);
  } catch (err) {
    return next(err);
  }
}

export default {
  findAll,
  getFormOptions,
  findOne,
  create,
  transitionStatus,
  recordEvent,
  addOutput,
};
