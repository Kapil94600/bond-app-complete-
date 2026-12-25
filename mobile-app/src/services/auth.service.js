// ============================================
// Auth API Service
// ============================================

import api from './api';

export const authService = {
  // ============================================
  // Legacy OTP flow (MSG91)
  // ============================================
  requestOTP: async (phone) => {
    const res = await api.post('/auth/request-otp', { phone });
    return res.data;
  },

  verifyOTP: async (phone, otp, deviceInfo = null) => {
    const payload = { phone, otp };
    if (deviceInfo && typeof deviceInfo === 'object') {
      payload.deviceInfo = deviceInfo;
    }
    const res = await api.post('/auth/verify-otp', payload);
    return res.data;
  },

  // ============================================
  // ✅ NEW: Firebase login
  // ============================================
  firebaseLogin: async (idToken, deviceInfo = null) => {
    const payload = { idToken };
    if (deviceInfo && typeof deviceInfo === 'object') {
      payload.deviceInfo = deviceInfo;
    }
    const res = await api.post('/auth/firebase-login', payload);
    return res.data;
  },

  // ============================================
  // Common
  // ============================================
  refreshToken: async (refreshToken) => {
    const res = await api.post('/auth/refresh-token', { refreshToken });
    return res.data;
  },

  logout: async () => {
    const res = await api.post('/auth/logout');
    return res.data;
  },

  logoutAll: async () => {
    const res = await api.post('/auth/logout-all');
    return res.data;
  },

  me: async () => {
    const res = await api.get('/auth/me');
    return res.data;
  },
};

export default authService;