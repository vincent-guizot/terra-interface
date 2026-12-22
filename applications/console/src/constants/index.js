import { PATHS } from '../app/router/paths.js';

export const APP_META = {
  NAME: 'Terra Interface',
  TAGLINE: 'Personal Self-Sustaining Home Operating System',
  HOMESTEAD: "Vincent's Farm (300 m² Master Plan)",
  VERSION: '1.1.0',
};

export const PAGINATION_DEFAULTS = {
  PAGE: 1,
  LIMIT: 20,
  MAX_LIMIT: 100,
};

export const ROLES = {
  ADMIN: 'ADMIN',
  MEMBER: 'MEMBER',
};

export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'terra_access_token',
  REFRESH_TOKEN: 'terra_refresh_token',
  USER: 'terra_user',
};

export { PATHS };

export default {
  APP_META,
  PAGINATION_DEFAULTS,
  ROLES,
  STORAGE_KEYS,
  PATHS,
};
