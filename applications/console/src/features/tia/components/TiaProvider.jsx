import React from 'react';
import { Provider as ReduxProvider } from 'react-redux';
import { store as defaultStore } from '@/app/store/index.js';

/**
 * Standalone Redux wrapper for rendering Tia-connected components in isolation (e.g. unit/SSR tests).
 * Uses Redux Toolkit directly without React Context.
 */
export function TiaProvider({ children, store = defaultStore }) {
  return <ReduxProvider store={store}>{children}</ReduxProvider>;
}

export default TiaProvider;
