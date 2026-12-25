// ============================================
// UI Store — with theme persistence + toast fix
// ============================================

import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../utils/constants';

let toastTimer = null;

const useUIStore = create((set, get) => ({
  theme: 'light',
  notificationCount: 0,
  toast: null,
  isOnline: true,
  keyboardVisible: false,

  init: async () => {
    try {
      const theme = await AsyncStorage.getItem(STORAGE_KEYS.THEME);
      if (theme) set({ theme });
    } catch (e) {}
  },

  setTheme: async (theme) => {
    await AsyncStorage.setItem(STORAGE_KEYS.THEME, theme);
    set({ theme });
  },

  toggleTheme: async () => {
    const newTheme = get().theme === 'light' ? 'dark' : 'light';
    await AsyncStorage.setItem(STORAGE_KEYS.THEME, newTheme);
    set({ theme: newTheme });
  },

  setNotificationCount: (count) => set({ notificationCount: count }),
  incrementNotificationCount: () =>
    set({ notificationCount: get().notificationCount + 1 }),
  resetNotificationCount: () => set({ notificationCount: 0 }),

  showToast: (message, type = 'info') => {
    if (toastTimer) clearTimeout(toastTimer);
    set({ toast: { message, type, id: Date.now() } });
    toastTimer = setTimeout(() => set({ toast: null }), 3000);
  },
  hideToast: () => {
    if (toastTimer) clearTimeout(toastTimer);
    set({ toast: null });
  },

  setOnline: (isOnline) => set({ isOnline }),
  setKeyboardVisible: (visible) => set({ keyboardVisible: visible }),
}));

export default useUIStore;