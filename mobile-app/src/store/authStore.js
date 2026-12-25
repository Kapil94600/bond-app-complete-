// ============================================
// Auth Store (Zustand) — Bond (with Firebase)
// ============================================

import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../utils/constants';
import authService from '../services/auth.service';
import userService from '../services/user.service';

const useAuthStore = create((set, get) => ({
  // ─── State ───
  user: null,
  accessToken: null,
  refreshToken: null,
  isAuthenticated: false,
  isLoading: false,
  isInitialized: false,

  // ─── Request OTP (legacy) ───
  requestOTP: async (phone) => {
    set({ isLoading: true });
    try {
      const response = await authService.requestOTP(phone);
      set({ isLoading: false });
      return { success: true, data: response.data };
    } catch (error) {
      set({ isLoading: false });
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to send OTP',
      };
    }
  },

  // ─── Verify OTP (legacy) ───
  verifyOTP: async (phone, otp, deviceInfo = null) => {
    set({ isLoading: true });
    try {
      const response = await authService.verifyOTP(phone, otp, deviceInfo);
      if (!response.success) throw new Error(response.message || 'Failed');

      const { user, accessToken, refreshToken } = response.data;

      await AsyncStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, accessToken);
      await AsyncStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
      await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));

      set({
        user,
        accessToken,
        refreshToken,
        isAuthenticated: true,
        isLoading: false,
      });

      return { success: true, user };
    } catch (error) {
      set({ isLoading: false });
      return {
        success: false,
        message: error.response?.data?.message || error.message || 'Failed',
      };
    }
  },

  // ============================================
  // ✅ NEW: Firebase Login (WITH DEBUG LOGS)
  // ============================================
  firebaseLogin: async (idToken, deviceInfo = null) => {
    set({ isLoading: true });

    // ✅ DEBUG — YAHAN SE START
    console.log('🔐 ============================');
    console.log('🔐 firebaseLogin called');
    console.log('🔐 idToken length:', idToken?.length || 0);
    console.log('🔐 idToken first 30:', idToken?.substring(0, 30));
    console.log('🔐 ============================');

    try {
      const response = await authService.firebaseLogin(idToken, deviceInfo);

      // ✅ DEBUG — Success response
      console.log('✅ firebaseLogin API SUCCESS');
      console.log('✅ Response:', JSON.stringify(response, null, 2));

      if (!response.success) {
        throw new Error(response.message || 'Failed');
      }

      const { user, accessToken, refreshToken } = response.data;

      await AsyncStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, accessToken);
      await AsyncStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
      await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));

      set({
        user,
        accessToken,
        refreshToken,
        isAuthenticated: true,
        isLoading: false,
      });

      console.log('✅ Login complete — user:', user?.name, 'role:', user?.role);

      return { success: true, user };
    } catch (error) {
      // ✅ DEBUG — Error detail
      console.error('❌ ============================');
      console.error('❌ firebaseLogin FAILED');
      console.error('❌ Message:', error.message);
      console.error('❌ Response status:', error.response?.status);
      console.error('❌ Response data:', JSON.stringify(error.response?.data, null, 2));
      console.error('❌ Request URL:', error.config?.url);
      console.error('❌ Base URL:', error.config?.baseURL);
      console.error('❌ Code:', error.code);
      console.error('❌ ============================');

      set({ isLoading: false });
      return {
        success: false,
        message:
          error.response?.data?.message ||
          error.message ||
          'Firebase login failed',
      };
    }
  },

  // ─── Load Session ───
  loadSession: async () => {
    try {
      const [[, accessToken], [, refreshToken], [, userStr]] =
        await AsyncStorage.multiGet([
          STORAGE_KEYS.ACCESS_TOKEN,
          STORAGE_KEYS.REFRESH_TOKEN,
          STORAGE_KEYS.USER,
        ]);

      if (accessToken && userStr) {
        let user = null;
        try {
          user = JSON.parse(userStr);
        } catch (e) {
          user = null;
        }

        set({
          user,
          accessToken,
          refreshToken,
          isAuthenticated: true,
          isInitialized: true,
        });

        try {
          const response = await userService.getProfile();
          if (response.success) {
            await AsyncStorage.setItem(
              STORAGE_KEYS.USER,
              JSON.stringify(response.data)
            );
            set({ user: response.data });
          }
        } catch (e) {
          console.log('Profile refresh failed (will retry on next action)');
        }
      } else {
        set({ isInitialized: true });
      }
    } catch (error) {
      console.error('Load session failed:', error);
      set({ isInitialized: true });
    }
  },

  // ─── Update User ───
  updateUser: async (updates) => {
    const currentUser = get().user;
    const updatedUser = { ...currentUser, ...updates };
    await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updatedUser));
    set({ user: updatedUser });
  },

  // ─── Refresh Profile ───
  refreshProfile: async () => {
    try {
      const response = await userService.getProfile();
      if (response.success) {
        await AsyncStorage.setItem(
          STORAGE_KEYS.USER,
          JSON.stringify(response.data)
        );
        set({ user: response.data });
        return response.data;
      }
    } catch (error) {
      console.error('Refresh profile failed:', error);
    }
  },

  // ─── Logout ───
  logout: async () => {
    try {
      await authService.logout();
    } catch (e) {}

    // ✅ Also sign out from Firebase
    try {
      const auth = require('@react-native-firebase/auth').default;
      await auth().signOut();
    } catch (e) {
      // Firebase not available (Expo Go)
    }

    await AsyncStorage.multiRemove([
      STORAGE_KEYS.ACCESS_TOKEN,
      STORAGE_KEYS.REFRESH_TOKEN,
      STORAGE_KEYS.USER,
    ]);

    set({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,
    });
  },

  // ─── Role Helpers ───
  isAdmin: () => get().user?.role === 'ADMIN',
  isGirl: () => get().user?.role === 'GIRL',
  isUser: () => get().user?.role === 'USER',
  isGirlPending: () => get().user?.girlRequestStatus === 'PENDING',
}));

export default useAuthStore;