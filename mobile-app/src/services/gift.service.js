// ============================================
// Gift API Service
// ============================================

import api from './api';

export const giftService = {
  // ============================================
  // Get active gifts (catalog)
  // ============================================
  getActiveGifts: async (category = null) => {
    const response = await api.get('/gifts/active', {
      params: category ? { category } : {},
    });
    return response.data;
  },

  // ============================================
  // Get top gifts
  // ============================================
  getTopGifts: async (limit = 10) => {
    const response = await api.get('/gifts/top', { params: { limit } });
    return response.data;
  },

  // ============================================
  // Get gifts by category
  // ============================================
  getGiftsByCategory: async (category) => {
    const response = await api.get(`/gifts/category/${category}`);
    return response.data;
  },

  // ============================================
  // Get gift by ID
  // ============================================
  getGiftById: async (id) => {
    const response = await api.get(`/gifts/${id}`);
    return response.data;
  },

  // ============================================
  // Send gift
  // ============================================
  sendGift: async (data) => {
    const response = await api.post('/gifts/send', data);
    return response.data;
  },

  // ============================================
  // Get my gift transactions
  // ============================================
  getTransactions: async (params = {}) => {
    const response = await api.get('/gifts/transactions', { params });
    return response.data;
  },

  // ============================================
  // Get unread gifts
  // ============================================
  getUnreadGifts: async () => {
    const response = await api.get('/gifts/unread');
    return response.data;
  },

  // ============================================
  // Mark gift as read
  // ============================================
  markAsRead: async (transactionId) => {
    const response = await api.put(`/gifts/transactions/${transactionId}/read`);
    return response.data;
  },
};

export default giftService;