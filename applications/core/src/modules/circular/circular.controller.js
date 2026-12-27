import circularService from './circular.service.js';
import { sendSuccess, sendCreated } from '../../utils/response.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const getOverview = asyncHandler(async (_req, res) => {
  const data = await circularService.getCircularOverview();
  return sendSuccess(res, data, 'Circular economy overview retrieved');
});

export const getBsfTrays = asyncHandler(async (_req, res) => {
  const trays = await circularService.getBsfTrays();
  return sendSuccess(res, trays, 'BSF trays retrieved');
});

export const recordBsfFeed = asyncHandler(async (req, res) => {
  const result = await circularService.recordBsfFeed(req.body);
  return sendCreated(res, result, 'BSF feed intake recorded');
});

export const recordMaggotHarvest = asyncHandler(async (req, res) => {
  const result = await circularService.recordMaggotHarvest(req.body);
  return sendCreated(res, result, 'Maggot harvest recorded');
});

export const getCompostBatches = asyncHandler(async (_req, res) => {
  const batches = await circularService.getCompostBatches();
  return sendSuccess(res, batches, 'Compost batches retrieved');
});

export const getThermophilicProfile = asyncHandler(async (_req, res) => {
  const profile = await circularService.getThermophilicProfile();
  return sendSuccess(res, profile, 'Bokashi thermophilic temperature profile retrieved');
});

export const recordCompostTurn = asyncHandler(async (req, res) => {
  const result = await circularService.recordCompostTurn(req.body);
  return sendSuccess(res, result);
});

export const recordCompostHarvest = asyncHandler(async (req, res) => {
  const result = await circularService.recordCompostHarvest(req.body);
  return sendSuccess(res, result);
});

export default {
  getOverview,
  getBsfTrays,
  recordBsfFeed,
  recordMaggotHarvest,
  getCompostBatches,
  getThermophilicProfile,
  recordCompostTurn,
  recordCompostHarvest,
};
