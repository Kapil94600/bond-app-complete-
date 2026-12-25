// ============================================
// Call Service
// ============================================

import api from './api';

export const callService = {
  initiateCall: (data) => api.post('/calls/initiate', data),
  acceptCall: (callId) => api.put(`/calls/${callId}/accept`),
  rejectCall: (callId) => api.put(`/calls/${callId}/reject`),
  cancelCall: (callId) => api.put(`/calls/${callId}/cancel`),
  endCall: (callId) => api.put(`/calls/${callId}/end`),

  getCallHistory: (params = {}) => api.get('/calls/history', { params }),
  getActiveCall: () => api.get('/calls/active'),
  getMissedCalls: () => api.get('/calls/missed'),
  getCallStats: () => api.get('/calls/stats'),
  getCallById: (callId) => api.get(`/calls/${callId}`),
};

export default callService;