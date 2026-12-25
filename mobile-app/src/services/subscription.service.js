// ============================================
// Subscription API Service
// ============================================

import api from './api';

export const subscriptionService = {
  // ============================================
  // Get all plans
  // ============================================
  getPlans: async () => {
    const response = await api.get('/subscriptions/plans');
    return response.data;
  },

  // ============================================
  // Get plan by ID
  // ============================================
  getPlanById: async (id) => {
    const response = await api.get(`/subscriptions/plans/${id}`);
    return response.data;
  },

  // ============================================
  // Subscribe to plan
  // ============================================
  subscribe: async (planId, autoRenew = false) => {
    const response = await api.post('/subscriptions/subscribe', {
      planId,
      autoRenew,
    });
    return response.data;
  },

  // ============================================
  // Get my active subscription
  // ============================================
  getMySubscription: async () => {
    const response = await api.get('/subscriptions/my-subscription');
    return response.data;
  },

  // ============================================
  // Get my subscription history
  // ============================================
  getMySubscriptions: async (params = {}) => {
    const response = await api.get('/subscriptions/my-subscriptions', {
      params,
    });
    return response.data;
  },

  // ============================================
  // Cancel subscription
  // ============================================
  cancelSubscription: async () => {
    const response = await api.post('/subscriptions/cancel');
    return response.data;
  },

  // ============================================
  // Check if user has active subscription
  // ============================================
  checkActive: async () => {
    const response = await api.get('/subscriptions/check');
    return response.data;
  },
};

export default subscriptionService;