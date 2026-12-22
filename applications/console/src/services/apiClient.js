// Unified API Client for Terra Interface Console
// Supports standardized 6-key response envelopes, Bearer auth, X-Request-Id tracing, and explicit error propagation.

const getEnvVar = (key, fallback = '') => {
  if (typeof process !== 'undefined' && process?.env && process.env[key] !== undefined) {
    return process.env[key];
  }
  if (typeof import.meta !== 'undefined' && import.meta?.env && import.meta.env[key] !== undefined) {
    return import.meta.env[key];
  }
  return fallback;
};

const API_BASE_URL =
  getEnvVar('VITE_API_BASE_URL') ||
  getEnvVar('VITE_API_URL') ||
  getEnvVar('NEXT_PUBLIC_API_URL') ||
  'http://localhost:4000/api/v1';
const IS_DEMO_MODE =
  getEnvVar('VITE_DEMO_MODE') === 'true' || getEnvVar('NEXT_PUBLIC_DEMO_MODE') === 'true';

const TOKEN_KEY = 'terra_access_token';

function readStoredToken() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(TOKEN_KEY) || null;
    }
  } catch {
    return null;
  }
  return null;
}

export class ApiError extends Error {
  constructor(message, statusCode = 500, details = null, code = null, requestId = null) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.details = details;
    this.code = code;
    this.requestId = requestId;
  }
}

export class ApiClient {
  static isDemoMode() {
    return IS_DEMO_MODE;
  }

  static getBaseUrl() {
    return API_BASE_URL;
  }

  static async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const token = readStoredToken();
    const headers = {
      'Content-Type': 'application/json',
      ...(token && !options.headers?.Authorization ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    };

    let response;
    try {
      response = await fetch(url, { ...options, headers });
    } catch (networkError) {
      const errorMsg = `Unable to connect to Terra Core Engine at ${API_BASE_URL}. Ensure core backend is running.`;
      console.error(`[ApiClient Network Error] ${options.method || 'GET'} ${endpoint}:`, networkError.message);
      throw new ApiError(errorMsg, 0, { originalError: networkError.message, endpoint });
    }

    let responseBody;
    try {
      responseBody = await response.json();
    } catch {
      responseBody = null;
    }

    const requestId = responseBody?.requestId || response.headers?.get?.('x-request-id') || null;

    if (!response.ok) {
      const errorMessage =
        responseBody?.error?.message ||
        responseBody?.message ||
        `HTTP ${response.status}: ${response.statusText}`;
      const details = responseBody?.error?.details ?? responseBody?.details ?? null;
      const code = responseBody?.error?.code ?? null;
      console.error(`[ApiClient Error] ${options.method || 'GET'} ${endpoint} [${response.status}]:`, errorMessage);
      throw new ApiError(errorMessage, response.status, details, code, requestId);
    }

    // Unpack standardized 6-key envelope: { success, message, data, meta, error, requestId }
    if (responseBody && typeof responseBody === 'object' && 'success' in responseBody && 'data' in responseBody) {
      return responseBody.data;
    }

    return responseBody;
  }

  static get(endpoint, params = {}) {
    const query = new URLSearchParams(params).toString();
    const path = query ? `${endpoint}?${query}` : endpoint;
    return this.request(path, { method: 'GET' });
  }

  static post(endpoint, data) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  static put(endpoint, data) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  static patch(endpoint, data) {
    return this.request(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  static delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  }
}
