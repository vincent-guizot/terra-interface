import { createSelector } from '@reduxjs/toolkit';

export const selectResourceFlowState = (state) => state.resourceFlow;
export const selectResourceFlows = (state) => state.resourceFlow.flows;
export const selectFlowClassification = (state) => state.resourceFlow.flowClassification;
export const selectStreamVector = (state) => state.resourceFlow.streamVector;
export const selectActiveLoopId = (state) => state.resourceFlow.activeLoopId;

export const selectFilteredResourceFlows = createSelector(
  [selectResourceFlows, selectFlowClassification, selectActiveLoopId],
  (flows, flowClassification, activeLoopId) =>
    flows.filter((flow) => {
      const matchesType = flowClassification === 'all' || flow.flowType === flowClassification;
      const matchesCycle =
        activeLoopId === 'all' ||
        (activeLoopId === 'bsf-protein' && (flow.id.includes('chk') || flow.id.includes('bsf') || flow.id.includes('scraps'))) ||
        (activeLoopId === 'compost-soil' && (flow.id.includes('frass') || flow.id.includes('compost') || flow.id.includes('manure'))) ||
        (activeLoopId === 'water-consumers' && flow.id.includes('water')) ||
        (activeLoopId === 'aqua-hydro' && flow.id.includes('aqua'));
      return matchesType && matchesCycle;
    })
);
