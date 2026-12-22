import dotenv from 'dotenv';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const apiRoot = path.resolve(__dirname, '../..');

export function loadEnvFiles(nodeEnv = process.env.NODE_ENV || 'development') {
  const candidates =
    nodeEnv === 'test'
      ? ['.env.test', '.env']
      : ['.env.local', `.env.${nodeEnv}`, '.env'];
  for (const filename of candidates) {
    const fullPath = path.join(apiRoot, filename);
    if (fs.existsSync(fullPath)) {
      dotenv.config({ path: fullPath, override: false });
    }
  }
}

loadEnvFiles(process.env.NODE_ENV || 'development');

const PLACEHOLDER_PATTERN = /<(?:user|pass|password|host|db|database|project|token|neon)>/i;

export function isValidPgUrl(raw) {
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed || PLACEHOLDER_PATTERN.test(trimmed)) return false;
  if (!/^postgres(?:ql)?:\/\//i.test(trimmed)) return false;
  try {
    const parsed = new URL(trimmed);
    return Boolean(parsed.hostname);
  } catch {
    return false;
  }
}

export function isLocalHost(hostname = '') {
  const host = String(hostname).trim().toLowerCase();
  return host === 'localhost' || host === '127.0.0.1' || host === '::1' || host === 'postgres';
}

export function isNeonHost(urlStr = '') {
  try {
    const { hostname } = new URL(urlStr);
    return hostname.toLowerCase().includes('neon.tech');
  } catch {
    return false;
  }
}

function ensureSslMode(urlStr, useSsl) {
  try {
    const parsed = new URL(urlStr);
    if (useSsl && !parsed.searchParams.has('sslmode')) {
      parsed.searchParams.set('sslmode', 'require');
    }
    return parsed.toString();
  } catch {
    return urlStr;
  }
}

export function buildLocalDatabaseUrl(source = process.env) {
  const host = (source.PGHOST || source.DB_HOST || 'localhost').trim() || 'localhost';
  const port = parseInt(source.PGPORT || source.DB_PORT || '1000', 10) || 1000;
  const database = (source.PGDATABASE || source.DB_NAME || 'terra_interface').trim() || 'terra_interface';
  const user = (source.PGUSER || source.DB_USERNAME || source.DB_USER || 'postgres').trim() || 'postgres';
  const password = source.PGPASSWORD ?? source.DB_PASSWORD ?? source.DB_PASS ?? 'admin';

  const localUrl = new URL('postgresql://localhost');
  localUrl.hostname = host;
  localUrl.port = String(port);
  localUrl.username = user;
  localUrl.password = String(password);
  localUrl.pathname = `/${database}`;
  return {
    url: localUrl.toString(),
    host,
    port,
    database,
    user,
    password: String(password),
  };
}

/**
 * Resolves the active PostgreSQL connection with strict Neon -> Local (localhost:1000) fallback:
 * 1. In test mode (NODE_ENV=test), NEVER reads NEON_* URLs; uses TEST_DATABASE_URL -> local PG.
 * 2. Otherwise checks NEON_DIRECT_URL / NEON_DATABASE_URL (valid non-placeholder postgres:// URL).
 * 3. Falls back to DIRECT_URL / DATABASE_URL if valid.
 * 4. Automatically switches to Local PostgreSQL 17 on localhost:1000 when cloud env vars are empty/invalid.
 */
export function resolveDatabaseConfig(source = process.env) {
  const nodeEnv = source.NODE_ENV || 'development';
  const isTest = nodeEnv === 'test';
  const local = buildLocalDatabaseUrl(source);

  const candidates = isTest
    ? [
        { key: 'TEST_DATABASE_URL', value: source.TEST_DATABASE_URL },
        { key: 'DATABASE_URL', value: source.DATABASE_URL },
      ]
    : [
        { key: 'NEON_DIRECT_URL', value: source.NEON_DIRECT_URL },
        { key: 'NEON_DATABASE_URL', value: source.NEON_DATABASE_URL },
        { key: 'DIRECT_URL', value: source.DIRECT_URL },
        { key: 'DATABASE_URL', value: source.DATABASE_URL },
      ];

  for (const candidate of candidates) {
    if (!isValidPgUrl(candidate.value)) continue;
    const rawUrl = candidate.value.trim();
    const parsed = new URL(rawUrl);
    const localTarget = isLocalHost(parsed.hostname);
    const neonTarget = candidate.key.startsWith('NEON_') || isNeonHost(rawUrl);
    const ssl = source.DB_SSL === 'true' ? true : source.DB_SSL === 'false' ? false : neonTarget || !localTarget;
    const finalUrl = ensureSslMode(rawUrl, ssl);

    return {
      url: finalUrl,
      mode: neonTarget ? 'NEON' : localTarget ? 'LOCAL' : 'REMOTE',
      source: candidate.key,
      ssl,
      skipDbCreate: source.SKIP_DB_CREATE === 'true' || neonTarget || !localTarget,
      host: parsed.hostname,
      port: Number(parsed.port) || 5432,
      database: parsed.pathname.replace(/^\//, '') || local.database,
      user: decodeURIComponent(parsed.username || local.user),
      password: decodeURIComponent(parsed.password || local.password),
    };
  }

  return {
    url: local.url,
    mode: 'LOCAL',
    source: 'LOCAL_FALLBACK',
    ssl: false,
    skipDbCreate: source.SKIP_DB_CREATE === 'true',
    host: local.host,
    port: local.port,
    database: local.database,
    user: local.user,
    password: local.password,
  };
}

const resolvedDb = resolveDatabaseConfig(process.env);
const jwtSecret = process.env.JWT_SECRET || 'terra-interface-local-dev-secret-change-me-32chars';

export const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  APP_NAME: process.env.APP_NAME || 'Terra Interface API',
  APP_VERSION: process.env.APP_VERSION || '1.1.0',
  PORT: parseInt(process.env.PORT || '4000', 10),
  API_PREFIX: process.env.API_PREFIX || '/api/v1',
  DATABASE_URL: resolvedDb.url,
  DIRECT_URL: process.env.DIRECT_URL || '',
  NEON_DATABASE_URL: process.env.NEON_DATABASE_URL || '',
  NEON_DIRECT_URL: process.env.NEON_DIRECT_URL || '',
  DB_MODE: resolvedDb.mode,
  DB_SSL: resolvedDb.ssl,
  SKIP_DB_CREATE: resolvedDb.skipDbCreate,
  PGHOST: resolvedDb.host,
  PGPORT: resolvedDb.port,
  PGDATABASE: resolvedDb.database,
  PGUSER: resolvedDb.user,
  PGPASSWORD: resolvedDb.password,
  CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:5173,http://localhost:3000',
  JWT_SECRET: jwtSecret,
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || `${jwtSecret}_refresh`,
  JWT_ACCESS_EXPIRES_IN: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  SWAGGER_ENABLED: process.env.SWAGGER_ENABLED !== 'false',
  AI_ENABLED: process.env.AI_ENABLED === 'true',
  AI_PROVIDER: process.env.AI_PROVIDER || '',
  AI_MODEL: process.env.AI_MODEL || '',
  AI_TIMEOUT_MS: parseInt(process.env.AI_TIMEOUT_MS || '30000', 10),
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || '',
  OPENAI_API_KEY: process.env.OPENAI_API_KEY || '',
  ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY || '',
  OLLAMA_BASE_URL: process.env.OLLAMA_BASE_URL || '',
  OLLAMA_MODEL: process.env.OLLAMA_MODEL || '',
  isProduction: process.env.NODE_ENV === 'production',
  isDevelopment: process.env.NODE_ENV !== 'production',
  isTest: process.env.NODE_ENV === 'test',
};

export default env;
