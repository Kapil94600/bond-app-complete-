// ============================================
// Girl Request API Service
// ============================================

import api from './api';

export const girlRequestService = {
  // Submit request to become a girl
  submitRequest: async (data) => {
    const response = await api.post('/girls/request', data);
    return response.data;
  },

  // Get my request status
  getMyRequest: async () => {
    const response = await api.get('/girls/request/me');
    return response.data;
  },

  // Cancel pending request
  cancelRequest: async () => {
    const response = await api.delete('/girls/request/me');
    return response.data;
  },

  // Check if can request
  canRequest: async () => {
    const response = await api.get('/girls/request/can-request');
    return response.data;
  },
};

export default girlRequestService;