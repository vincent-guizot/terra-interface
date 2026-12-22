import { randomUUID } from 'node:crypto';

export function requestIdMiddleware(req, res, next) {
  const incoming = typeof req.get === 'function' ? req.get('X-Request-Id') : req.headers?.['x-request-id'];
  const sanitized =
    typeof incoming === 'string' && incoming.trim().length > 0 && incoming.trim().length <= 128
      ? incoming.trim()
      : randomUUID();
  req.requestId = sanitized;
  if (res.locals) res.locals.requestId = sanitized;
  if (typeof res.setHeader === 'function') {
    res.setHeader('X-Request-Id', sanitized);
  }
  return next();
}

export default requestIdMiddleware;
