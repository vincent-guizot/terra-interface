import { configureStore } from '@reduxjs/toolkit';
import rootReducer from './rootReducer.js';
import { telemetrySyncMiddleware } from './middleware/telemetrySyncMiddleware.js';

export function createAppStore(preloadedState) {
  return configureStore({
    reducer: rootReducer,
    preloadedState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        serializableCheck: {
          // Ignore date/time instances in telemetry payloads
          ignoredActions: ['homestead/fetchStatus/fulfilled'],
        },
      }).concat(telemetrySyncMiddleware),
    devTools: import.meta.env?.DEV,
  });
}

export const store = createAppStore();

export { useAppDispatch, useAppSelector } from './hooks.js';
export default store;
