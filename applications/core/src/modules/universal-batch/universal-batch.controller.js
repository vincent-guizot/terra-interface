import { UniversalBatchService } from './universal-batch.service.js';
import { prisma } from '../../prisma/prisma.service.js';
import { sendSuccess, sendCreated } from '../../utils/response.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { validateBatchTransitionPayload } from './universal-batch.validator.js';

const universalBatchService = new UniversalBatchService(prisma);

export const findAll = asyncHandler(async (req, res) => {
  const { domain, status } = req.query;
  return sendSuccess(res, await universalBatchService.findAll(domain, status));
});

export const getFormOptions = asyncHandler(async (_req, res) => {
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
});

export const findOne = asyncHandler(async (req, res) =>
  sendSuccess(res, await universalBatchService.findOne(req.params.id)),
);

export const create = asyncHandler(async (req, res) =>
  sendCreated(res, await universalBatchService.create(req.body)),
);

export const transitionStatus = asyncHandler(async (req, res) => {
  const { newStatus, reason } = validateBatchTransitionPayload(req.body);
  const updated = await universalBatchService.transitionStatus(req.params.id, newStatus, reason);
  return sendSuccess(res, updated);
});

export const recordEvent = asyncHandler(async (req, res) =>
  sendCreated(res, await universalBatchService.recordEvent(req.params.id, req.body)),
);

export const addOutput = asyncHandler(async (req, res) =>
  sendCreated(res, await universalBatchService.addOutput(req.params.id, req.body)),
);

export default { findAll, getFormOptions, findOne, create, transitionStatus, recordEvent, addOutput };
