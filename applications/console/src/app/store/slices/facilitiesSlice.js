import { createSlice } from '@reduxjs/toolkit';
import { masterPlanFacilities, MASTER_PLAN_CLARIFICATIONS_NEEDED } from '@/data/homestead/master-plan.js';

const initialState = {
  facilities: masterPlanFacilities,
  selectedFacilityId: null,
  categoryFilter: 'All',
  viewMode: '3d', // '3d' | 'zones' | 'flow'
  cadClarifications: MASTER_PLAN_CLARIFICATIONS_NEEDED,
  loading: false,
};

export const facilitiesSlice = createSlice({
  name: 'facilities',
  initialState,
  reducers: {
    selectFacility: (state, action) => {
      state.selectedFacilityId = action.payload;
    },
    setCategoryFilter: (state, action) => {
      state.categoryFilter = action.payload;
    },
    setViewMode: (state, action) => {
      state.viewMode = action.payload;
    },
    updateFacilityStatus: (state, action) => {
      const { id, status } = action.payload;
      const facility = state.facilities.find((f) => f.id === id);
      if (facility) {
        facility.status = status;
        facility.lastUpdated = new Date().toISOString();
      }
    },
  },
});

export const {
  selectFacility,
  setCategoryFilter,
  setViewMode,
  updateFacilityStatus,
} = facilitiesSlice.actions;

export default facilitiesSlice.reducer;
