// ============================================
// Girl API Service
// ============================================

import api from './api';

export const girlService = {
  // ============================================
  // Get available girls (public)
  // ============================================
  getAvailableGirls: async (params = {}) => {
    const response = await api.get('/girls/available', { params });
    return response.data;
  },

  // ============================================
  // Get top girls
  // ============================================
  getTopGirls: async (limit = 10) => {
    const response = await api.get('/girls/top', { params: { limit } });
    return response.data;
  },

  // ============================================
  // Get girl by ID
  // ============================================
  getGirlById: async (id) => {
    const response = await api.get(`/girls/${id}`);
    return response.data;
  },

  // ============================================
  // Get girl by user ID
  // ============================================
  getGirlByUserId: async (userId) => {
    const response = await api.get(`/girls/user/${userId}`);
    return response.data;
  },

  // ============================================
  // Get my girl profile (if user is girl)
  // ============================================
  getMyProfile: async () => {
    const response = await api.get('/girls/profile/me');
    return response.data;
  },

  // ============================================
  // Update my girl profile
  // ============================================
  updateMyProfile: async (data) => {
    const response = await api.put('/girls/profile/me', data);
    return response.data;
  },

  // ============================================
  // Update online status
  // ============================================
  updateOnlineStatus: async (isOnline) => {
    const response = await api.put('/girls/profile/online', { isOnline });
    return response.data;
  },

  // ============================================
  // Update availability
  // ============================================
  updateAvailability: async (isAvailable) => {
    const response = await api.put('/girls/profile/availability', {
      isAvailable,
    });
    return response.data;
  },

  // ============================================
  // Upload verification documents
  // ============================================
  uploadVerificationDocuments: async (idProofUrl, selfieUrl) => {
    const response = await api.post('/girls/profile/verification', {
      idProofUrl,
      selfieUrl,
    });
    return response.data;
  },

  // ============================================
  // Get my earnings
  // ============================================
  getEarnings: async () => {
    const response = await api.get('/girls/profile/earnings');
    return response.data;
  },

  // ============================================
  // Delete my girl profile
  // ============================================
  deleteMyProfile: async () => {
    const response = await api.delete('/girls/profile/me');
    return response.data;
  },
};

export default girlService;