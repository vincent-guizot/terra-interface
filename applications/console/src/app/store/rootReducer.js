import { combineReducers } from '@reduxjs/toolkit';
import homesteadReducer from './slices/homesteadSlice.js';
import facilitiesReducer from './slices/facilitiesSlice.js';
import resourceFlowReducer from './slices/resourceFlowSlice.js';
import managementReducer from './slices/managementSlice.js';
import uiReducer from './slices/uiSlice.js';
import tiaReducer from './slices/tiaSlice.js';

const rootReducer = combineReducers({
  homestead: homesteadReducer,
  facilities: facilitiesReducer,
  resourceFlow: resourceFlowReducer,
  management: managementReducer,
  ui: uiReducer,
  tia: tiaReducer,
});

export default rootReducer;
