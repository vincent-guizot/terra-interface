import cultivationService from './cultivation.service.js';
import { sendSuccess, sendCreated } from '../../utils/response.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const getSummary = asyncHandler(async (_req, res) => {
  const data = await cultivationService.getCultivationSummary();
  return sendSuccess(res, data, 'Cultivation summary retrieved successfully');
});

export const getMicrogreenCalibration = asyncHandler((_req, res) =>
  sendSuccess(res, cultivationService.getMicrogreenCalibration()),
);

export const getCatalog = asyncHandler(async (req, res) => {
  const catalog = await cultivationService.getCatalog(req.query.category);
  return sendSuccess(res, catalog);
});

export const createCropVariety = asyncHandler(async (req, res) => {
  const variety = await cultivationService.createCropVariety(req.body);
  return sendCreated(res, variety);
});

export const getActiveBatches = asyncHandler(async (_req, res) => {
  const batches = await cultivationService.getActiveBatches();
  return sendSuccess(res, batches);
});

export const calculateNutrientDosing = asyncHandler(async (req, res) => {
  const dosing = await cultivationService.calculateNutrientDosing(req.body);
  return sendSuccess(res, dosing);
});

export default {
  getSummary,
  getMicrogreenCalibration,
  getCatalog,
  createCropVariety,
  getActiveBatches,
  calculateNutrientDosing,
};
