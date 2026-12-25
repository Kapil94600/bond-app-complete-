// ============================================
// Wallet API Service
// ============================================

import api from './api';

export const walletService = {
  // Get wallet (coins + girl balance if girl)
  getWallet: async () => {
    const response = await api.get('/wallet');
    return response.data;
  },

  // Transactions
  getTransactions: async (params = {}) => {
    const response = await api.get('/wallet/transactions', { params });
    return response.data;
  },

  // Stats — coins focused
  getStats: async () => {
    const response = await api.get('/wallet/stats');
    return response.data;
  },

  // Coin packages
  getCoinPackages: async () => {
    const response = await api.get('/wallet/coin-packages');
    return response.data;
  },

  // Purchase coins
  purchaseCoins: async (packageId, paymentInfo = {}) => {
    const response = await api.post('/wallet/purchase-coins', {
      packageId,
      paymentInfo,
    });
    return response.data;
  },

  // Girl-only: withdraw earnings
  requestWithdrawal: async (data) => {
    const response = await api.post('/wallet/withdraw', data);
    return response.data;
  },

  // Girl-only: withdrawal history
  getWithdrawals: async (params = {}) => {
    const response = await api.get('/wallet/withdrawals', { params });
    return response.data;
  },
};

export default walletService;