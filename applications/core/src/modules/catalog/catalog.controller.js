import catalogService from './catalog.service.js';
import { sendSuccess, sendCreated } from '../../utils/response.js';

export async function getMeasurementUnits(_req, res, next) {
  try {
    const data = await catalogService.getMeasurementUnits();
    return sendSuccess(res, data, 'Measurement units retrieved successfully');
  } catch (err) {
    return next(err);
  }
}

export async function getProducts(_req, res, next) {
  try {
    const data = await catalogService.getProducts();
    return sendSuccess(res, data, 'Products retrieved successfully');
  } catch (err) {
    return next(err);
  }
}

export async function createProduct(req, res, next) {
  try {
    const product = await catalogService.createProduct(req.body);
    return sendCreated(res, product);
  } catch (err) {
    return next(err);
  }
}

export async function convertUnit(req, res, next) {
  try {
    const result = await catalogService.convertUnit(req.body);
    return sendSuccess(res, result);
  } catch (err) {
    return next(err);
  }
}

export default {
  getMeasurementUnits,
  getProducts,
  createProduct,
  convertUnit,
};
