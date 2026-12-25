// ============================================
// Banner Service
// ============================================

import api from './api';

export const bannerService = {
  getActiveBanners: async (params = {}) => {
    const res = await api.get('/banners/active', { params });
    return res.data;
  },
};

export default bannerService;