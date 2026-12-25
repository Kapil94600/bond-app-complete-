// ============================================
// Chat API Service — Mobile
// ============================================

import api from './api';

export const chatService = {
  // ============================================
  // Chats
  // ============================================
  getChats: (params = {}) => api.get('/chats', { params }),
  getChatById: (id) => api.get(`/chats/${id}`),
  createDirectChat: (userId) => api.post('/chats/direct', { userId }),
  createGroupChat: (data) => api.post('/chats/group', data),
  deleteChat: (id) => api.delete(`/chats/${id}`),

  // ============================================
  // Messages
  // ============================================
  getMessages: (chatId, params = {}) =>
    api.get(`/chats/${chatId}/messages`, { params }),
  sendMessage: (chatId, data) => api.post(`/chats/${chatId}/messages`, data),
  markAsRead: (chatId) => api.put(`/chats/${chatId}/read`),
  editMessage: (messageId, data) =>
    api.put(`/chats/messages/${messageId}`, data),
  deleteMessageForMe: (messageId) =>
    api.delete(`/chats/messages/${messageId}/me`),
  deleteMessageForAll: (messageId) =>
    api.delete(`/chats/messages/${messageId}/all`),

  // ============================================
  // Reactions
  // ============================================
  addReaction: (messageId, data) =>
    api.post(`/chats/messages/${messageId}/reactions`, data),
  removeReaction: (messageId) =>
    api.delete(`/chats/messages/${messageId}/reactions`),

  // ============================================
  // Search
  // ============================================
  searchMessages: (params) => api.get('/chats/search', { params }),
  getUnreadCount: () => api.get('/chats/unread/total'),

  // ============================================
  // ✅ NEW: Get chat costs (message cost, girl earning %)
  // ============================================
  getChatCosts: () => api.get('/chats/costs'),

  // ============================================
  // Group
  // ============================================
  addParticipants: (chatId, data) =>
    api.put(`/chats/${chatId}/participants`, data),
  removeParticipant: (chatId, userId) =>
    api.delete(`/chats/${chatId}/participants/${userId}`),
  leaveGroup: (chatId) => api.post(`/chats/${chatId}/leave`),
};

export default chatService;