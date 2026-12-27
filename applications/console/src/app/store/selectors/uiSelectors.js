import { createSelector } from '@reduxjs/toolkit';

export const selectUiState = (state) => state.ui;
export const selectIsQuickLogOpen = (state) => state.ui.isQuickLogOpen;
export const selectIsInspectionDrawerOpen = (state) => state.ui.isInspectionDrawerOpen;
export const selectIsMobileNavOpen = (state) => state.ui.isMobileNavOpen;
export const selectUiNotifications = (state) => state.ui.notifications;

export const selectUnreadNotificationsCount = createSelector(
  [selectUiNotifications],
  (notifications) => notifications.filter((n) => !n.read).length
);
