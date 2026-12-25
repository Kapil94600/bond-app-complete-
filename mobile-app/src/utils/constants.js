// ============================================
// App Constants — Bond
// ============================================

import Constants from 'expo-constants';

// ─── API Configuration ───
const getApiUrl = () => {
  // ✅ 1. .env override (highest priority — hamesha yahi use karo)
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }

  // ✅ 2. Fallback: Local dev (agar .env nahi hai)
  if (__DEV__) {
    const hostUri =
      Constants.expoConfig?.hostUri ||
      Constants.manifest2?.extra?.expoGo?.debuggerHost ||
      Constants.manifest?.debuggerHost ||
      'localhost:8081';
    const host = hostUri.split(':')[0];
    return `http://${host}:5000/api`;
  }

  // ✅ 3. Production fallback — lowercase 'milo'
  return 'https://milo-backend-xvvb.onrender.com/api';
};

export const API_URL = getApiUrl();

export const SOCKET_URL =
  process.env.EXPO_PUBLIC_SOCKET_URL ||
  'https://milo-backend-xvvb.onrender.com';

export const PUBLIC_URL = SOCKET_URL;

// App Info
export const APP_NAME = 'Bond';
export const APP_VERSION = '1.0.0';

// Storage Keys
export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'Bond_access_token',
  REFRESH_TOKEN: 'Bond_refresh_token',
  USER: 'Bond_user',
  THEME: 'Bond_theme',
  ONBOARDING: 'Bond_onboarding',
  PUSH_TOKEN: 'Bond_push_token',
};

// User Roles
export const ROLES = {
  USER: 'USER',
  GIRL: 'GIRL',
  ADMIN: 'ADMIN',
};

// Status
export const STATUS = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
  BLOCKED: 'BLOCKED',
  DELETED: 'DELETED',
};

// Call Types
export const CALL_TYPES = {
  VOICE: 'VOICE',
  VIDEO: 'VIDEO',
};

// Call Status
export const CALL_STATUS = {
  INITIATED: 'INITIATED',
  CONNECTED: 'CONNECTED',
  ENDED: 'ENDED',
  MISSED: 'MISSED',
  REJECTED: 'REJECTED',
  CANCELLED: 'CANCELLED',
};

// Message Types
export const MESSAGE_TYPES = {
  TEXT: 'TEXT',
  IMAGE: 'IMAGE',
  VIDEO: 'VIDEO',
  AUDIO: 'AUDIO',
  FILE: 'FILE',
  GIF: 'GIF',
  STICKER: 'STICKER',
};

// Transaction Types
export const TRANSACTION_TYPES = {
  CREDIT: 'CREDIT',
  DEBIT: 'DEBIT',
};

// Notification Types
export const NOTIFICATION_TYPES = {
  CHAT: 'CHAT',
  CALL: 'CALL',
  COIN: 'COIN',
  SYSTEM: 'SYSTEM',
  PROMO: 'PROMO',
  REWARD: 'REWARD',
};

// Socket Events
export const SOCKET_EVENTS = {
  CONNECT: 'connect',
  DISCONNECT: 'disconnect',
  ERROR: 'error',

  USER_ONLINE: 'user:online',
  USER_OFFLINE: 'user:offline',

  CHAT_JOIN: 'chat:join',
  CHAT_LEAVE: 'chat:leave',
  CHAT_JOINED: 'chat:joined',
  CHAT_LEFT: 'chat:left',
  CHAT_MESSAGE: 'chat:message',
  CHAT_OPENED: 'chat:opened',
  CHAT_NEW_MESSAGE: 'chat:new-message',
  MESSAGE_DELIVERED: 'message:delivered',
  MESSAGE_SEEN: 'message:seen',
  TYPING_START: 'typing:start',
  TYPING_STOP: 'typing:stop',

  CALL_INITIATE: 'call:initiate',
  CALL_INCOMING: 'call:incoming',
  CALL_ACCEPT: 'call:accept',
  CALL_ACCEPTED: 'call:accepted',
  CALL_REJECT: 'call:reject',
  CALL_REJECTED: 'call:rejected',
  CALL_END: 'call:end',
  CALL_ENDED: 'call:ended',
  CALL_MISSED: 'call:missed',
  CALL_CANCEL: 'call:cancel',
  CALL_CANCELLED: 'call:cancelled',
  CALL_USER_OFFLINE: 'call:user-offline',
  CALL_BUSY: 'call:busy',
  CALL_INITIATED: 'call:initiated',

  WEBRTC_OFFER: 'webrtc:offer',
  WEBRTC_ANSWER: 'webrtc:answer',
  WEBRTC_ICE_CANDIDATE: 'webrtc:ice-candidate',

  NOTIFICATION: 'notification',
};

// Pagination
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
};

// Phone Validation
export const PHONE_REGEX = /^\d{10,15}$/;
export const OTP_REGEX = /^\d{6}$/;

// Default Rates
export const DEFAULT_RATES = {
  VOICE_CALL: 10,
  VIDEO_CALL: 20,
  MESSAGE: 1,
  GIFT_RECEIVER_PERCENT: 50,
};