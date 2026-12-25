// ============================================
// Chat Store (Zustand) — Bond (FIXED)
// ============================================

import { create } from 'zustand';

const useChatStore = create((set, get) => ({
  // ─── State ───
  chats: [],
  activeChat: null,
  messages: {},
  unreadCount: 0,
  typingUsers: {},
  isLoading: false,
  hasLoadedOnce: false,

  // ─── Set Chats List ───
  setChats: (chats) => {
    set({
      chats: Array.isArray(chats) ? chats : [],
      hasLoadedOnce: true,
    });
  },

  // ─── Update Single Chat ───
  updateChat: (chat) => {
    if (!chat?.id) return;

    const chats = get().chats || [];
    const index = chats.findIndex((c) => c.id === chat.id);

    if (index >= 0) {
      const updated = [...chats];
      updated[index] = { ...updated[index], ...chat };
      updated.sort((a, b) => {
        const tA = a.lastMessageAt ? new Date(a.lastMessageAt).getTime() : 0;
        const tB = b.lastMessageAt ? new Date(b.lastMessageAt).getTime() : 0;
        return tB - tA;
      });
      set({ chats: updated });
    } else {
      // ✅ New chat — add to top
      set({ chats: [chat, ...chats] });
    }
  },

  // ─── Set Active Chat ───
  setActiveChat: (chat) => set({ activeChat: chat }),

  // ─── Set Messages ───
  setMessages: (chatId, messages) => {
    if (!chatId) return;
    set({
      messages: {
        ...get().messages,
        [chatId]: Array.isArray(messages) ? messages : [],
      },
    });
  },

  // ─── Add Message ───
  addMessage: (chatId, message) => {
    if (!chatId || !message) return;

    const existing = get().messages[chatId] || [];

    // Duplicate check
    if (existing.some((m) => m.id === message.id)) return;

    set({
      messages: {
        ...get().messages,
        [chatId]: [...existing, message],
      },
    });

    // Update chat lastMessage
    const chats = get().chats || [];
    const chatIndex = chats.findIndex((c) => c.id === chatId);

    if (chatIndex >= 0) {
      const updatedChats = [...chats];
      updatedChats[chatIndex] = {
        ...updatedChats[chatIndex],
        lastMessage: message,
        lastMessageAt: message.createdAt,
      };
      updatedChats.sort((a, b) => {
        const tA = a.lastMessageAt ? new Date(a.lastMessageAt).getTime() : 0;
        const tB = b.lastMessageAt ? new Date(b.lastMessageAt).getTime() : 0;
        return tB - tA;
      });
      set({ chats: updatedChats });
    }
  },

  // ─── Replace Message (temp → real) ───
  replaceMessage: (chatId, tempId, realMessage) => {
    if (!chatId || !tempId) return;

    const existing = get().messages[chatId] || [];
    const updated = existing.map((m) =>
      m.id === tempId ? { ...realMessage } : m
    );
    set({
      messages: {
        ...get().messages,
        [chatId]: updated,
      },
    });

    // ✅ Also update chat's lastMessage
    const chats = get().chats || [];
    const chatIndex = chats.findIndex((c) => c.id === chatId);
    if (chatIndex >= 0) {
      const updatedChats = [...chats];
      updatedChats[chatIndex] = {
        ...updatedChats[chatIndex],
        lastMessage: realMessage,
        lastMessageAt: realMessage.createdAt,
      };
      set({ chats: updatedChats });
    }
  },

  // ─── Update Message ───
  updateMessage: (chatId, messageId, updates) => {
    if (!chatId || !messageId) return;

    const existing = get().messages[chatId] || [];
    const updated = existing.map((m) =>
      m.id === messageId ? { ...m, ...updates } : m
    );
    set({
      messages: {
        ...get().messages,
        [chatId]: updated,
      },
    });
  },

  // ─── Delete Message ───
  deleteMessage: (chatId, messageId) => {
    if (!chatId || !messageId) return;

    const existing = get().messages[chatId] || [];
    set({
      messages: {
        ...get().messages,
        [chatId]: existing.filter((m) => m.id !== messageId),
      },
    });
  },

  // ─── Unread ───
  setUnreadCount: (count) => set({ unreadCount: Number(count) || 0 }),
  incrementUnread: () => set({ unreadCount: (get().unreadCount || 0) + 1 }),
  resetUnread: () => set({ unreadCount: 0 }),

  // ─── Typing ───
  setTyping: (chatId, userId, name, isTyping) => {
    if (!chatId || !userId) return;

    const typingUsers = { ...get().typingUsers };
    if (!typingUsers[chatId]) typingUsers[chatId] = {};

    if (isTyping) {
      typingUsers[chatId][userId] = name;
    } else {
      delete typingUsers[chatId][userId];
    }

    set({ typingUsers });
  },

  // ─── Clear All ───
  clearAll: () => {
    set({
      chats: [],
      activeChat: null,
      messages: {},
      unreadCount: 0,
      typingUsers: {},
      hasLoadedOnce: false,
    });
  },
}));

export default useChatStore;