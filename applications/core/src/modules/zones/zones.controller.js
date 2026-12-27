import zonesService from './zones.service.js';
import { sendSuccess } from '../../utils/response.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const getFacilities = asyncHandler(async (_req, res) => {
  const data = await zonesService.getAllFacilities();
  return sendSuccess(res, data, 'Facilities retrieved successfully');
});

export const getFacilityById = asyncHandler(async (req, res) => {
  const data = await zonesService.getFacilityById(req.params.id);
  return sendSuccess(res, data, 'Facility details retrieved successfully');
});

export const getBuildings = asyncHandler(async (_req, res) => {
  const data = await zonesService.getAllBuildings();
  return sendSuccess(res, data, 'Buildings retrieved successfully');
});

export default { getFacilities, getFacilityById, getBuildings };
