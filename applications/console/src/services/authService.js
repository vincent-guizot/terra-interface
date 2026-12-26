import { ApiClient, ApiError } from './apiClient.js';
import { STORAGE_KEYS } from '../constants/index.js';

export function getAccessToken() {
  try {
    return window.localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
  } catch {
    return null;
  }
}

export function setAuthSession(session) {
  try {
    if (session?.accessToken) window.localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, session.accessToken);
    if (session?.refreshToken) window.localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, session.refreshToken);
    if (session?.user) window.localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(session.user));
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export function clearAuthSession() {
  try {
    window.localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    window.localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
    window.localStorage.removeItem(STORAGE_KEYS.USER);
  } catch {
    // Ignore storage errors
  }
}

export const authService = {
  async login(credentials) {
    const session = await ApiClient.post('/auth/login', credentials);
    setAuthSession(session);
    return session;
  },
  async refresh(refreshToken) {
    const session = await ApiClient.post('/auth/refresh', { refreshToken });
    setAuthSession(session);
    return session;
  },
  async logout() {
    try {
      await ApiClient.post('/auth/logout', {});
    } finally {
      clearAuthSession();
    }
  },
  me() {
    return ApiClient.get('/auth/me');
  },
};

export const api = ApiClient;
export { ApiClient, ApiError };
export default api;
