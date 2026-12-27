import productionService from './production.service.js';
import { sendSuccess, sendError } from '../../utils/response.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const getSummary = asyncHandler(async (_req, res) => {
  const summary = await productionService.getSummary();
  return sendSuccess(res, summary, 'Production summary retrieved successfully');
});

export const getCategories = asyncHandler(async (_req, res) => {
  const categories = await productionService.getCategories();
  return sendSuccess(res, categories, 'Production categories retrieved');
});

export const getCategoryById = asyncHandler(async (req, res) => {
  const category = await productionService.getCategoryById(req.params.id);
  if (!category) {
    return sendError(res, 404, `Production category '${req.params.id}' not found`);
  }
  return sendSuccess(res, category, 'Production category retrieved');
});

export default { getSummary, getCategories, getCategoryById };
