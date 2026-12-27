/**
 * Telemetry Sync & Action Audit Middleware
 * Intercepts Redux actions to provide operational observability across homestead services.
 */
export const telemetrySyncMiddleware = () => (next) => (action) => {
  if (
    typeof action?.type === 'string' &&
    (action.type.startsWith('homestead/') ||
      action.type.startsWith('facilities/') ||
      action.type.startsWith('tia/'))
  ) {
    if (import.meta.env?.DEV) {
      console.debug('[Homestead Audit Event]:', action.type, action.payload);
    }
  }
  return next(action);
};
