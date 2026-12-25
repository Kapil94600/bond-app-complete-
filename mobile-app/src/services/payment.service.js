// ============================================
// Payment Service — Mobile API Client
// ============================================

import api from './api';

export const paymentService = {
  createOrder: async (packageId) => {
    try {
      const response = await api.post('/payments/create-order', {
        packageId,
      });
      return response.data;
    } catch (error) {
      console.error('❌ Create order error:', error);
      throw error;
    }
  },

  verifyPayment: async (paymentData) => {
    try {
      const response = await api.post('/payments/verify', paymentData);
      return response.data;
    } catch (error) {
      console.error('❌ Verify payment error:', error);
      throw error;
    }
  },

  getPaymentHistory: async (params = {}) => {
    try {
      const response = await api.get('/wallet/transactions', {
        params: {
          ...params,
          category: 'COIN_PURCHASE',
        },
      });
      return response.data;
    } catch (error) {
      console.error('❌ Payment history error:', error);
      throw error;
    }
  },
};

export default paymentService;