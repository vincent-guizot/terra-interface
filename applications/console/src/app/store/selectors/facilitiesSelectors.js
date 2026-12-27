import { createSelector } from '@reduxjs/toolkit';

export const selectFacilitiesState = (state) => state.facilities;
export const selectFacilities = (state) => state.facilities.facilities;
export const selectSelectedFacilityId = (state) => state.facilities.selectedFacilityId;
export const selectFacilityCategoryFilter = (state) => state.facilities.categoryFilter;
export const selectMapViewMode = (state) => state.facilities.viewMode;
export const selectCadClarifications = (state) => state.facilities.cadClarifications;

export const selectSelectedFacility = createSelector(
  [selectFacilities, selectSelectedFacilityId],
  (facilities, selectedId) => facilities.find((f) => f.id === selectedId) ?? null
);

export const selectFilteredFacilities = createSelector(
  [selectFacilities, selectFacilityCategoryFilter],
  (facilities, categoryFilter) =>
    facilities.filter((f) => categoryFilter === 'All' || f.category === categoryFilter)
);
