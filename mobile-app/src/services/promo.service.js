// ============================================
// Promo Service
// ============================================

import api from './api';

export const promoService = {
  validatePromo: (code, amount = 0) =>
    api.get(`/promos/validate/${code}`, { params: { amount } }),
  applyPromo: (code, amount, orderId = null) =>
    api.post(`/promos/apply/${code}`, { amount, orderId }),
};

export default promoService;