import cultivationService from './cultivation.service.js';
import { sendSuccess, sendCreated } from '../../utils/response.js';

export async function getSummary(_req, res, next) {
  try {
    const data = await cultivationService.getCultivationSummary();
    return sendSuccess(res, data, 'Cultivation summary retrieved successfully');
  } catch (err) {
    return next(err);
  }
}

export function getMicrogreenCalibration(_req, res, next) {
  try {
    return sendSuccess(res, cultivationService.getMicrogreenCalibration());
  } catch (err) {
    return next(err);
  }
}

export async function getCatalog(req, res, next) {
  try {
    const catalog = await cultivationService.getCatalog(req.query.category);
    return sendSuccess(res, catalog);
  } catch (err) {
    return next(err);
  }
}

export async function createCropVariety(req, res, next) {
  try {
    const variety = await cultivationService.createCropVariety(req.body);
    return sendCreated(res, variety);
  } catch (err) {
    return next(err);
  }
}

export async function getActiveBatches(_req, res, next) {
  try {
    const batches = await cultivationService.getActiveBatches();
    return sendSuccess(res, batches);
  } catch (err) {
    return next(err);
  }
}

export async function calculateNutrientDosing(req, res, next) {
  try {
    const dosing = await cultivationService.calculateNutrientDosing(req.body);
    return sendSuccess(res, dosing);
  } catch (err) {
    return next(err);
  }
}

export default {
  getSummary,
  getMicrogreenCalibration,
  getCatalog,
  createCropVariety,
  getActiveBatches,
  calculateNutrientDosing,
};
