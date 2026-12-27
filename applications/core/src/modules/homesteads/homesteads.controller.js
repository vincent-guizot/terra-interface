import homesteadsService from './homesteads.service.js';
import { sendSuccess } from '../../utils/response.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const getProfile = asyncHandler(async (_req, res) => {
  const data = await homesteadsService.getProfile();
  return sendSuccess(res, data, 'Homestead profile retrieved successfully');
});

export const getStatus = asyncHandler(async (_req, res) => {
  const data = await homesteadsService.getStatus();
  return sendSuccess(res, data, 'Homestead ecosystem status retrieved successfully');
});

export const getAutonomy = asyncHandler(async (_req, res) => {
  const data = await homesteadsService.getAutonomy();
  return sendSuccess(res, data, 'Homestead autonomy metrics retrieved successfully');
});

export default { getProfile, getStatus, getAutonomy };
