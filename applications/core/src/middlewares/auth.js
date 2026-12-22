import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import { sendError } from '../utils/response.js';

function extractBearerToken(req) {
  const header = typeof req.get === 'function' ? req.get('Authorization') : req.headers?.authorization;
  if (!header || typeof header !== 'string' || !header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token || null;
}

export function optionalAuth(req, _res, next) {
  const token = extractBearerToken(req);
  if (!token) return next();
  try {
    const payload = jwt.verify(token, env.JWT_SECRET);
    if (!payload.typ || payload.typ === 'access') {
      req.user = {
        id: payload.sub,
        email: payload.email,
        username: payload.username,
        role: payload.role,
      };
    }
  } catch {
    req.user = undefined;
  }
  return next();
}

export function authenticate(req, res, next) {
  const token = extractBearerToken(req);
  if (!token) {
    return sendError(res, 401, 'Authentication required', 'UNAUTHORIZED');
  }
  try {
    const payload = jwt.verify(token, env.JWT_SECRET);
    if (payload.typ && payload.typ !== 'access') {
      return sendError(res, 401, 'Invalid access token', 'UNAUTHORIZED');
    }
    req.user = {
      id: payload.sub,
      email: payload.email,
      username: payload.username,
      role: payload.role,
    };
    return next();
  } catch {
    return sendError(res, 401, 'Invalid or expired token', 'UNAUTHORIZED');
  }
}

export function requireRoles(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 401, 'Authentication required', 'UNAUTHORIZED');
    }
    if (!roles.includes(req.user.role)) {
      return sendError(res, 403, `Insufficient role. Required: ${roles.join(', ')}`, 'FORBIDDEN');
    }
    return next();
  };
}

export default { optionalAuth, authenticate, requireRoles };
