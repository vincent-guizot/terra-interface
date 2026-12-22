import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../../prisma/prisma.service.js';
import env from '../../config/env.js';
import { AppError } from '../../middlewares/errorHandler.js';

export function sanitizeUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    username: user.username,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
    lastLoginAt: user.lastLoginAt ?? null,
    createdAt: user.createdAt,
  };
}

function issueTokens(user) {
  const accessToken = jwt.sign(
    { sub: user.id, email: user.email, username: user.username, role: user.role, typ: 'access' },
    env.JWT_SECRET,
    { expiresIn: env.JWT_ACCESS_EXPIRES_IN },
  );
  const refreshToken = jwt.sign(
    { sub: user.id, role: user.role, typ: 'refresh' },
    env.JWT_REFRESH_SECRET,
    { expiresIn: env.JWT_REFRESH_EXPIRES_IN },
  );
  return { accessToken, refreshToken };
}

export async function recordActivity({
  actorId = null,
  actorEmail = null,
  action,
  resource = null,
  method = null,
  path = null,
  statusCode = null,
  requestId = null,
  metadata = null,
}) {
  try {
    await prisma.activityLog.create({
      data: {
        actorId,
        actorEmail,
        action,
        resource,
        method,
        path,
        statusCode,
        requestId,
        metadata,
      },
    });
  } catch {
    // Non-blocking audit persistence
  }
}

export async function login({ email, username, identifier, password }, meta = {}) {
  const loginId = String(email || username || identifier || '').trim().toLowerCase();
  if (!loginId || !password) {
    throw new AppError('Email or username and password are required', 400, 'VALIDATION_ERROR');
  }

  const user = await prisma.user.findFirst({
    where: {
      OR: [{ email: loginId }, { username: loginId }],
    },
  });

  if (!user || !bcrypt.compareSync(String(password), user.passwordHash)) {
    throw new AppError('Invalid credentials', 401, 'UNAUTHORIZED');
  }

  if (!user.isActive) {
    throw new AppError('User account is inactive', 403, 'FORBIDDEN');
  }

  const tokens = issueTokens(user);
  const refreshTokenHash = bcrypt.hashSync(tokens.refreshToken, 10);
  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { refreshTokenHash, lastLoginAt: new Date() },
  });

  await recordActivity({
    actorId: updated.id,
    actorEmail: updated.email,
    action: 'AUTH_LOGIN',
    resource: 'auth',
    method: 'POST',
    path: '/api/v1/auth/login',
    statusCode: 200,
    requestId: meta.requestId ?? null,
  });

  return {
    user: sanitizeUser(updated),
    tokens,
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
  };
}

export async function refresh({ refreshToken }, meta = {}) {
  if (!refreshToken || typeof refreshToken !== 'string') {
    throw new AppError('refreshToken is required', 400, 'VALIDATION_ERROR');
  }

  let payload;
  try {
    payload = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET);
  } catch {
    throw new AppError('Invalid or expired refresh token', 401, 'UNAUTHORIZED');
  }

  if (payload.typ !== 'refresh' || !payload.sub) {
    throw new AppError('Invalid refresh token', 401, 'UNAUTHORIZED');
  }

  const user = await prisma.user.findUnique({ where: { id: payload.sub } });
  if (!user || !user.isActive || !user.refreshTokenHash || !bcrypt.compareSync(refreshToken, user.refreshTokenHash)) {
    throw new AppError('Refresh session is invalid or revoked', 401, 'UNAUTHORIZED');
  }

  const tokens = issueTokens(user);
  const refreshTokenHash = bcrypt.hashSync(tokens.refreshToken, 10);
  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { refreshTokenHash },
  });

  await recordActivity({
    actorId: updated.id,
    actorEmail: updated.email,
    action: 'AUTH_REFRESH',
    resource: 'auth',
    method: 'POST',
    path: '/api/v1/auth/refresh',
    statusCode: 200,
    requestId: meta.requestId ?? null,
  });

  return {
    user: sanitizeUser(updated),
    tokens,
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
  };
}

export async function logout(userId, meta = {}) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (user) {
    await prisma.user.update({
      where: { id: user.id },
      data: { refreshTokenHash: null },
    });
    await recordActivity({
      actorId: user.id,
      actorEmail: user.email,
      action: 'AUTH_LOGOUT',
      resource: 'auth',
      method: 'POST',
      path: '/api/v1/auth/logout',
      statusCode: 200,
      requestId: meta.requestId ?? null,
    });
  }
  return null;
}

export async function getMe(userId) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new AppError('User not found', 404, 'RESOURCE_NOT_FOUND');
  }
  return sanitizeUser(user);
}

export default { login, refresh, logout, getMe, sanitizeUser, recordActivity };
