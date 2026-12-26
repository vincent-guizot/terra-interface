import circularService from './circular.service.js';
import { sendSuccess, sendCreated } from '../../utils/response.js';

export async function getOverview(_req, res, next) {
  try {
    const data = await circularService.getCircularOverview();
    return sendSuccess(res, data, 'Circular economy overview retrieved');
  } catch (err) {
    return next(err);
  }
}

export async function getBsfTrays(_req, res, next) {
  try {
    const trays = await circularService.getBsfTrays();
    return sendSuccess(res, trays, 'BSF trays retrieved');
  } catch (err) {
    return next(err);
  }
}

export async function recordBsfFeed(req, res, next) {
  try {
    const result = await circularService.recordBsfFeed(req.body);
    return sendCreated(res, result, 'BSF feed intake recorded');
  } catch (err) {
    return next(err);
  }
}

export async function recordMaggotHarvest(req, res, next) {
  try {
    const result = await circularService.recordMaggotHarvest(req.body);
    return sendCreated(res, result, 'Maggot harvest recorded');
  } catch (err) {
    return next(err);
  }
}

export async function getCompostBatches(_req, res, next) {
  try {
    const batches = await circularService.getCompostBatches();
    return sendSuccess(res, batches, 'Compost batches retrieved');
  } catch (err) {
    return next(err);
  }
}

export async function getThermophilicProfile(_req, res, next) {
  try {
    const profile = await circularService.getThermophilicProfile();
    return sendSuccess(res, profile, 'Bokashi thermophilic temperature profile retrieved');
  } catch (err) {
    return next(err);
  }
}

export async function recordCompostTurn(req, res, next) {
  try {
    const result = await circularService.recordCompostTurn(req.body);
    return sendSuccess(res, result);
  } catch (err) {
    return next(err);
  }
}

export async function recordCompostHarvest(req, res, next) {
  try {
    const result = await circularService.recordCompostHarvest(req.body);
    return sendSuccess(res, result);
  } catch (err) {
    return next(err);
  }
}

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
