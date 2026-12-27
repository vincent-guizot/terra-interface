import resourcesService from './resources.service.js';
import { sendSuccess, sendError } from '../../utils/response.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const getOverview = asyncHandler(async (_req, res) => {
  const overview = await resourcesService.getResourcesOverview();
  return sendSuccess(res, overview, 'Homestead resources overview retrieved');
});

export const getResourceFlows = asyncHandler(async (req, res) => {
  const { category, flowType } = req.query;
  const flows = await resourcesService.getResourceFlows(category, flowType);
  return sendSuccess(res, flows, 'Resource flows retrieved');
});

export const getFlowById = asyncHandler(async (req, res) => {
  const flow = await resourcesService.getFlowById(req.params.id);
  if (!flow) {
    return sendError(res, 404, `Resource flow '${req.params.id}' not found`);
  }
  return sendSuccess(res, flow, 'Resource flow retrieved');
});

export default { getOverview, getResourceFlows, getFlowById };
