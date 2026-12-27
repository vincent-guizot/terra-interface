const test = require('node:test');
const assert = require('node:assert/strict');
const load = require('./load-source.cjs');

const redux = load(`
export { createAppStore } from './src/app/store/index.js';
export * from './src/app/store/slices/index.js';
export * from './src/app/store/selectors/index.js';
`);

test('Redux store initializes all six domain slices consistently', () => {
  const store = redux.createAppStore();
  const state = store.getState();
  assert.deepEqual(
    Object.keys(state).sort(),
    ['facilities', 'homestead', 'management', 'resourceFlow', 'tia', 'ui']
  );
});

test('tiaSlice handles open, minimize, maximize, mood, peek, and pending prompts', () => {
  const store = redux.createAppStore();
  assert.equal(redux.selectTiaIsOpen(store.getState()), false);
  assert.equal(redux.selectTiaShowPeek(store.getState()), true);

  store.dispatch(redux.openTia('Check cistern levels'));
  assert.equal(redux.selectTiaIsOpen(store.getState()), true);
  assert.equal(redux.selectTiaIsMinimized(store.getState()), false);
  assert.equal(redux.selectTiaShowPeek(store.getState()), false);
  assert.equal(redux.selectTiaPendingPrompt(store.getState()), 'Check cistern levels');

  store.dispatch(redux.clearPendingPrompt());
  assert.equal(redux.selectTiaPendingPrompt(store.getState()), '');

  store.dispatch(redux.setMood('thinking'));
  assert.equal(redux.selectTiaMood(store.getState()), 'thinking');

  store.dispatch(redux.minimizeTia());
  assert.equal(redux.selectTiaIsMinimized(store.getState()), true);

  store.dispatch(redux.maximizeTia());
  assert.equal(redux.selectTiaIsMinimized(store.getState()), false);

  store.dispatch(redux.closeTia());
  assert.equal(redux.selectTiaIsOpen(store.getState()), false);

  store.dispatch(redux.showPeekMessage('Solar surplus ready'));
  assert.equal(redux.selectTiaShowPeek(store.getState()), true);
  assert.equal(redux.selectTiaPeekMessage(store.getState()), 'Solar surplus ready');

  store.dispatch(redux.dismissPeek());
  assert.equal(redux.selectTiaShowPeek(store.getState()), false);
});

test('facilitiesSlice and memoized selectors filter and select canonical facilities', () => {
  const store = redux.createAppStore();
  const all = redux.selectFacilities(store.getState());
  assert.ok(all.length >= 10);
  assert.equal(redux.selectSelectedFacility(store.getState()), null);

  store.dispatch(redux.selectFacility(all[0].id));
  assert.equal(redux.selectSelectedFacility(store.getState()).id, all[0].id);

  store.dispatch(redux.setViewMode('zones'));
  assert.equal(redux.selectMapViewMode(store.getState()), 'zones');

  const category = all[0].category;
  store.dispatch(redux.setCategoryFilter(category));
  const filtered = redux.selectFilteredFacilities(store.getState());
  assert.ok(filtered.length > 0 && filtered.every((f) => f.category === category));
});

test('resourceFlowSlice filters by classification and ecological loop', () => {
  const store = redux.createAppStore();
  const total = redux.selectResourceFlows(store.getState()).length;
  assert.ok(total > 0);

  store.dispatch(redux.setFlowClassification('ACTUAL'));
  const actualOnly = redux.selectFilteredResourceFlows(store.getState());
  assert.ok(actualOnly.every((f) => f.flowType === 'ACTUAL'));

  store.dispatch(redux.resetResourceFlowFilters());
  assert.equal(redux.selectFilteredResourceFlows(store.getState()).length, total);
});

test('managementSlice and uiSlice update active tab, search query, and unread notifications', () => {
  const store = redux.createAppStore();

  store.dispatch(redux.setActiveTab('aquaculture'));
  store.dispatch(redux.setSearchQuery('tilapia'));
  assert.equal(redux.selectManagementActiveTab(store.getState()), 'aquaculture');
  assert.equal(redux.selectManagementSearchQuery(store.getState()), 'tilapia');

  assert.equal(redux.selectUnreadNotificationsCount(store.getState()), 2);
  store.dispatch(redux.markAllNotificationsRead());
  assert.equal(redux.selectUnreadNotificationsCount(store.getState()), 0);

  store.dispatch(redux.toggleMobileNav(true));
  assert.equal(redux.selectIsMobileNavOpen(store.getState()), true);
});
