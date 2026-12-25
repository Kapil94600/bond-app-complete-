// ============================================
// User API Service
// ============================================

import api from './api';

export const userService = {
  getProfile: async () => {
    const response = await api.get('/users/profile');
    return response.data;
  },

  getStats: async () => {
    const response = await api.get('/users/stats');
    return response.data;
  },

  updateProfile: async (data) => {
    const response = await api.put('/users/profile', data);
    return response.data;
  },

  updateSettings: async (data) => {
    const response = await api.put('/users/settings', data);
    return response.data;
  },

  updateDeviceToken: async (token, platform, deviceInfo) => {
    const response = await api.post('/users/device-token', {
      token,
      platform,
      deviceInfo,
    });
    return response.data;
  },

  removeDeviceToken: async (token) => {
    const response = await api.delete('/users/device-token', {
      data: { token },
    });
    return response.data;
  },

  updateOnlineStatus: async (isOnline) => {
    const response = await api.put('/users/online-status', { isOnline });
    return response.data;
  },

  getNearbyUsers: async (lat, lng, radius = 10) => {
    const response = await api.get('/users/nearby', {
      params: { lat, lng, radius },
    });
    return response.data;
  },

  // ✅ New search endpoint
  searchUsers: async (query, params = {}) => {
    const response = await api.get('/users/search', {
      params: { q: query, ...params },
    });
    return response.data;
  },

  getUserById: async (id) => {
    const response = await api.get(`/users/${id}`);
    return response.data;
  },

  deleteAccount: async () => {
    const response = await api.delete('/users/delete-account');
    return response.data;
  },
};

export default userService;