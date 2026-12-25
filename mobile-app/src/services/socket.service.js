// ============================================
// Socket.IO Client Service — FULLY FIXED
// ============================================

import { io } from 'socket.io-client';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SOCKET_URL, STORAGE_KEYS } from '../utils/constants';

let socket = null;
let isConnecting = false;
let pendingEvents = [];

// ============================================
// Connect Socket
// ============================================
export const connectSocket = async () => {
  if (socket?.connected) {
    console.log('✅ Socket already connected:', socket.id);
    return socket;
  }

  if (isConnecting) {
    console.log('⏳ Socket connecting in progress...');
    return socket;
  }

  isConnecting = true;

  try {
    const token = await AsyncStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);

    if (!token) {
      console.log('❌ No token — cannot connect socket');
      isConnecting = false;
      return null;
    }

    console.log('🔌 Connecting to socket:', SOCKET_URL);

    socket = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 20000,
      forceNew: true,
    });

    socket.on('connect', () => {
      console.log('✅ Socket connected:', socket?.id);

      if (pendingEvents.length > 0) {
        console.log(`📤 Flushing ${pendingEvents.length} pending events`);
        pendingEvents.forEach(({ event, data }) => {
          socket?.emit(event, data);
        });
        pendingEvents = [];
      }
    });

    socket.on('disconnect', (reason) => {
      console.log('❌ Socket disconnected:', reason);
    });

    socket.on('connect_error', (error) => {
      console.error('❌ Socket connection error:', error.message);
    });

    socket.on('reconnect', () => {
      console.log('🔄 Socket reconnected');
    });

    return socket;
  } catch (error) {
    console.error('❌ Socket connect failed:', error);
    return null;
  } finally {
    isConnecting = false;
  }
};

// ============================================
// Disconnect Socket
// ============================================
export const disconnectSocket = () => {
  if (socket) {
    try {
      socket.removeAllListeners();
      socket.disconnect();
    } catch (e) {
      // silent
    }
    socket = null;
    pendingEvents = [];
    console.log('Socket disconnected manually');
  }
};

// ============================================
// Get Socket Instance
// ============================================
export const getSocket = () => socket;

// ============================================
// Emit with Queue
// ============================================
export const emit = (event, data) => {
  if (socket?.connected) {
    socket.emit(event, data);
  } else {
    console.log(`⏳ Queuing event (socket not ready): ${event}`);
    pendingEvents.push({ event, data });

    if (pendingEvents.length > 50) {
      pendingEvents.shift();
    }
  }
};

// ============================================
// ✅ Listen Event — SAFE VERSION
// ============================================
export const on = (event, callback) => {
  const currentSocket = socket;

  // ✅ If no socket, return no-op
  if (!currentSocket) {
    return () => {};
  }

  try {
    currentSocket.on(event, callback);
  } catch (e) {
    return () => {};
  }

  // ✅ Capture currentSocket in closure (not global socket)
  return () => {
    try {
      if (currentSocket) {
        currentSocket.off(event, callback);
      }
    } catch (e) {
      // silent — socket may be closed
    }
  };
};

// ============================================
// ✅ Remove Listener — SAFE VERSION
// ============================================
export const off = (event, callback) => {
  try {
    if (socket) {
      socket.off(event, callback);
    }
  } catch (e) {
    // silent
  }
};

// ============================================
// Check Connection
// ============================================
export const isConnected = () => socket?.connected || false;

// ============================================
// Wait for connection
// ============================================
export const waitForConnection = (timeout = 5000) => {
  return new Promise((resolve) => {
    if (socket?.connected) return resolve(true);

    const timer = setTimeout(() => {
      console.warn('⚠️ Socket connection timeout');
      resolve(false);
    }, timeout);

    if (socket) {
      const onConnect = () => {
        clearTimeout(timer);
        socket?.off('connect', onConnect);
        resolve(true);
      };
      socket.once('connect', onConnect);
    } else {
      clearTimeout(timer);
      resolve(false);
    }
  });
};

export default {
  connectSocket,
  disconnectSocket,
  getSocket,
  emit,
  on,
  off,
  isConnected,
  waitForConnection,
};