import intelligenceService from './intelligence.service.js';
import { sendSuccess } from '../../utils/response.js';

export async function getAutonomyScores(_req, res, next) {
  try {
    const scores = await intelligenceService.getAutonomyScores();
    return sendSuccess(res, scores, 'Homestead autonomy scores calculated');
  } catch (err) {
    return next(err);
  }
}

export async function getInsights(_req, res, next) {
  try {
    const insights = await intelligenceService.getInsights();
    return sendSuccess(res, insights, 'AI recommendations and insights retrieved');
  } catch (err) {
    return next(err);
  }
}

export async function applyRecommendation(req, res, next) {
  try {
    const { id } = req.params;
    const notes = req.body?.notes;
    const rec = await intelligenceService.applyRecommendation(id, notes);
    return sendSuccess(res, rec, 'Recommendation applied');
  } catch (err) {
    return next(err);
  }
}

export async function dismissRecommendation(req, res, next) {
  try {
    const { id } = req.params;
    const rec = await intelligenceService.dismissRecommendation(id);
    return sendSuccess(res, rec, 'Recommendation dismissed');
  } catch (err) {
    return next(err);
  }
}

export async function diagnosePlant(req, res, next) {
  try {
    const { leafZone, chlorosisType, cropType } = req.query;
    const diagnosis = await intelligenceService.diagnosePlant({
      leafZone: leafZone || 'lower',
      chlorosisType: chlorosisType || 'uniform',
      cropType,
    });
    return sendSuccess(res, diagnosis, 'Plant diagnosis generated');
  } catch (err) {
    return next(err);
  }
}

export async function diagnosePlantFromBody(req, res, next) {
  try {
    const diagnosis = await intelligenceService.diagnosePlant(req.body);
    return sendSuccess(res, diagnosis);
  } catch (err) {
    return next(err);
  }
}

export async function processQuery(req, res, next) {
  try {
    const response = await intelligenceService.processQuery(req.body);
    return sendSuccess(res, response);
  } catch (err) {
    return next(err);
  }
}

export async function getForecast(_req, res, next) {
  try {
    const forecast = await intelligenceService.getForecast();
    return sendSuccess(res, forecast);
  } catch (err) {
    return next(err);
  }
}

export async function getRules(_req, res, next) {
  try {
    const rules = await intelligenceService.getRules();
    return sendSuccess(res, rules, 'Ecological rules retrieved');
  } catch (err) {
    return next(err);
  }
}

export function exportChatAudit(_req, res) {
  const audit = intelligenceService.exportChatAudit();
  res.setHeader('Content-Type', 'application/json');
  return res.send(audit);
}

export default {
  getAutonomyScores,
  getInsights,
  applyRecommendation,
  dismissRecommendation,
  diagnosePlant,
  diagnosePlantFromBody,
  processQuery,
  getForecast,
  getRules,
  exportChatAudit,
};
