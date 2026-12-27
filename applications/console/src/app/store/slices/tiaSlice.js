import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  isOpen: false,
  isMinimized: false,
  mood: 'idle', // 'idle' | 'thinking' | 'happy' | 'alert'
  pendingPrompt: '',
  peekMessage: "👋 Halo Vincent! Sistem ekosistem 300 m² berjalan 94.2% otonom.",
  showPeek: true,
};

export const tiaSlice = createSlice({
  name: 'tia',
  initialState,
  reducers: {
    openTia: (state, action) => {
      state.isOpen = true;
      state.isMinimized = false;
      state.showPeek = false;
      if (action.payload) {
        state.pendingPrompt = action.payload;
      }
    },
    closeTia: (state) => {
      state.isOpen = false;
      state.isMinimized = false;
    },
    toggleTia: (state) => {
      state.isOpen = !state.isOpen;
      state.isMinimized = false;
      state.showPeek = false;
    },
    minimizeTia: (state) => {
      state.isMinimized = true;
    },
    maximizeTia: (state) => {
      state.isMinimized = false;
      state.isOpen = true;
    },
    setMood: (state, action) => {
      state.mood = action.payload;
    },
    showPeekMessage: (state, action) => {
      state.peekMessage = action.payload;
      state.showPeek = true;
    },
    dismissPeek: (state) => {
      state.showPeek = false;
    },
    clearPendingPrompt: (state) => {
      state.pendingPrompt = '';
    },
  },
});

export const {
  openTia,
  closeTia,
  toggleTia,
  minimizeTia,
  maximizeTia,
  setMood,
  showPeekMessage,
  dismissPeek,
  clearPendingPrompt,
} = tiaSlice.actions;

export default tiaSlice.reducer;
