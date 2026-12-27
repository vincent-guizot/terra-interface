import catalogService from './catalog.service.js';
import { sendSuccess, sendCreated } from '../../utils/response.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const getMeasurementUnits = asyncHandler(async (_req, res) => {
  const data = await catalogService.getMeasurementUnits();
  return sendSuccess(res, data, 'Measurement units retrieved successfully');
});

export const getProducts = asyncHandler(async (_req, res) => {
  const data = await catalogService.getProducts();
  return sendSuccess(res, data, 'Products retrieved successfully');
});

export const createProduct = asyncHandler(async (req, res) => {
  const product = await catalogService.createProduct(req.body);
  return sendCreated(res, product);
});

export const convertUnit = asyncHandler(async (req, res) => {
  const result = await catalogService.convertUnit(req.body);
  return sendSuccess(res, result);
});

export default { getMeasurementUnits, getProducts, createProduct, convertUnit };
