import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/store/hooks.js';
import { selectTiaState } from '@/app/store/selectors/tiaSelectors.js';
import {
  openTia as openTiaAction,
  closeTia as closeTiaAction,
  toggleTia as toggleTiaAction,
  minimizeTia as minimizeTiaAction,
  maximizeTia as maximizeTiaAction,
  setMood as setMoodAction,
  showPeekMessage,
  dismissPeek as dismissPeekAction,
  clearPendingPrompt as clearPendingPromptAction,
} from '@/app/store/slices/tiaSlice.js';

let peekHideTimer = null;

export function useTia() {
  const dispatch = useAppDispatch();
  const {
    isOpen,
    isMinimized,
    mood,
    pendingPrompt,
    peekMessage,
    showPeek,
  } = useAppSelector(selectTiaState);

  const openTia = useCallback(
    (initialPrompt = '') => {
      dispatch(openTiaAction(initialPrompt));
    },
    [dispatch]
  );

  const closeTia = useCallback(() => {
    dispatch(closeTiaAction());
  }, [dispatch]);

  const toggleTia = useCallback(() => {
    dispatch(toggleTiaAction());
  }, [dispatch]);

  const minimizeTia = useCallback(() => {
    dispatch(minimizeTiaAction());
  }, [dispatch]);

  const maximizeTia = useCallback(() => {
    dispatch(maximizeTiaAction());
  }, [dispatch]);

  const setMood = useCallback(
    (nextMood) => {
      dispatch(setMoodAction(nextMood));
    },
    [dispatch]
  );

  const triggerPeek = useCallback(
    (message, autoHideMs = 8000) => {
      if (peekHideTimer) {
        clearTimeout(peekHideTimer);
        peekHideTimer = null;
      }
      dispatch(showPeekMessage(message));
      if (autoHideMs > 0) {
        peekHideTimer = setTimeout(() => {
          dispatch(dismissPeekAction());
          peekHideTimer = null;
        }, autoHideMs);
      }
    },
    [dispatch]
  );

  const dismissPeek = useCallback(() => {
    if (peekHideTimer) {
      clearTimeout(peekHideTimer);
      peekHideTimer = null;
    }
    dispatch(dismissPeekAction());
  }, [dispatch]);

  const clearPendingPrompt = useCallback(() => {
    dispatch(clearPendingPromptAction());
  }, [dispatch]);

  return {
    isOpen,
    isMinimized,
    mood,
    setMood,
    pendingPrompt,
    clearPendingPrompt,
    peekMessage,
    showPeek,
    openTia,
    closeTia,
    toggleTia,
    minimizeTia,
    maximizeTia,
    triggerPeek,
    dismissPeek,
  };
}

export default useTia;
