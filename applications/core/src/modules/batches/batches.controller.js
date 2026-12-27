import batchesService from './batches.service.js';
import { sendSuccess } from '../../utils/response.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const getAllBatches = asyncHandler(async (req, res) => {
  const data = await batchesService.getAllBatches(req.query.domain);
  return sendSuccess(res, data, 'Batches retrieved successfully');
});

export const getBatchById = asyncHandler(async (req, res) => {
  const data = await batchesService.getBatchById(req.params.id);
  return sendSuccess(res, data, 'Batch details retrieved successfully');
});

export default { getAllBatches, getBatchById };
