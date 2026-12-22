/**
 * Standardized 6-Key API Response Formatters
 * Envelope: { success, message, data, meta, error, requestId }
 */
import { ERROR_CODES_BY_STATUS } from '../constants/api-response.constants.js';

function getRequestId(res) {
  return res?.req?.requestId ?? res?.locals?.requestId ?? null;
}

export function buildPagination(page = 1, limit = 20, total = 0) {
  const safePage = Math.max(1, Number.parseInt(String(page), 10) || 1);
  const safeLimit = Math.max(1, Number.parseInt(String(limit), 10) || 20);
  const safeTotal = Math.max(0, Number(total) || 0);
  const totalPages = Math.max(1, Math.ceil(safeTotal / safeLimit));
  return {
    page: safePage,
    limit: safeLimit,
    total: safeTotal,
    totalPages,
    hasNextPage: safePage < totalPages,
    hasPrevPage: safePage > 1,
  };
}

export function sendSuccess(res, data = null, message = 'Operation successful', statusCode = 200, meta = null) {
  return res.status(statusCode).json({
    success: true,
    message,
    data: data === undefined ? null : data,
    meta: meta ?? null,
    error: null,
    requestId: getRequestId(res),
  });
}

export function sendCreated(res, data = null, message = 'Resource created successfully') {
  return sendSuccess(res, data, message, 201, null);
}

export function sendPaginated(res, items = [], { page = 1, limit = 20, total = items.length } = {}, message = 'Operation successful', extraMeta = {}) {
  const pagination = buildPagination(page, limit, total);
  return sendSuccess(res, items, message, 200, { ...extraMeta, pagination });
}

export function sendDeleted(res, message = 'Resource deleted successfully') {
  return sendSuccess(res, null, message, 200, null);
}

export function sendNoContent(res) {
  return res.status(204).send();
}

export function sendError(res, statusCode, message, code = ERROR_CODES_BY_STATUS[statusCode] || 'REQUEST_FAILED', details = null) {
  return res.status(statusCode).json({
    success: false,
    message,
    data: null,
    meta: null,
    error: {
      code,
      details: details === undefined ? null : details,
    },
    requestId: getRequestId(res),
  });
}

export default {
  buildPagination,
  sendSuccess,
  sendCreated,
  sendPaginated,
  sendDeleted,
  sendNoContent,
  sendError,
};
