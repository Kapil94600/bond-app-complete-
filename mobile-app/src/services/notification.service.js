// ============================================
// Notification Service
// ============================================

import api from './api';

export const notificationService = {
  // User
  getMyNotifications: (params = {}) => api.get('/notifications', { params }),
  getUnreadCount: () => api.get('/notifications/unread/count'),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read-all'),
  deleteNotification: (id) => api.delete(`/notifications/${id}`),
  deleteAll: () => api.delete('/notifications/delete-all'),

  // Admin
  sendToUser: (data) => api.post('/notifications/admin/send', data),
  sendBulk: (data) => api.post('/notifications/admin/send-bulk', data),
  broadcast: (data) => api.post('/notifications/admin/broadcast', data),
};

export default notificationService;