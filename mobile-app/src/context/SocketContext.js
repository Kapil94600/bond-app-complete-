// ============================================
// Socket.IO Context Provider — FIXED
// ============================================

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
} from 'react';
import { useRouter } from 'expo-router';
import socketService from '../services/socket.service';
import useAuthStore from '../store/authStore';
import useChatStore from '../store/chatStore';
import useCallStore from '../store/callStore';
import useUIStore from '../store/uiStore';
import { SOCKET_EVENTS } from '../utils/constants';

const SocketContext = createContext(null);

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within SocketProvider');
  }
  return context;
};

export const SocketProvider = ({ children }) => {
  const router = useRouter();
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const userId = user?.id || user?._id;

  const mountedRef = useRef(true);

  // ============================================
  // Connect / Disconnect
  // ============================================
  useEffect(() => {
    mountedRef.current = true;

    if (!isAuthenticated || !userId) {
      console.log('🔌 Skipping socket connect — not authenticated');
      socketService.disconnectSocket?.();
      setSocket(null);
      setIsConnected(false);
      return;
    }

    const init = async () => {
      try {
        const s = await socketService.connectSocket();
        if (!mountedRef.current) return;

        setSocket(s);

        if (s) {
          setIsConnected(s.connected || false);

          s.on('connect', () => {
            if (mountedRef.current) setIsConnected(true);
          });
          s.on('disconnect', () => {
            if (mountedRef.current) setIsConnected(false);
          });
        }
      } catch (e) {
        console.log('❌ Socket init failed:', e.message);
      }
    };

    init();

    return () => {
      mountedRef.current = false;
    };
  }, [isAuthenticated, userId]);

  // ============================================
  // Chat Listeners
  // ============================================
  useEffect(() => {
    if (!socket) return;

    const addMessage = useChatStore.getState().addMessage;
    const replaceMessage = useChatStore.getState().replaceMessage;
    const updateChat = useChatStore.getState().updateChat;
    const incrementUnread = useChatStore.getState().incrementUnread;
    const setTyping = useChatStore.getState().setTyping;

    const unsubMessage = socketService.on(
      SOCKET_EVENTS.CHAT_MESSAGE,
      (message) => {
        if (!message || !message.chatId) return;

        if (message.tempId) {
          replaceMessage(message.chatId, message.tempId, message);
        } else {
          addMessage(message.chatId, message);
        }

        updateChat({
          id: message.chatId,
          lastMessage: message,
          lastMessageAt: message.createdAt,
        });

        if (message.senderId !== userId) {
          incrementUnread();
        }
      }
    );

    const unsubNewMessage = socketService.on(
      SOCKET_EVENTS.CHAT_NEW_MESSAGE,
      ({ chatId, message }) => {
        if (!chatId || !message) return;
        updateChat({
          id: chatId,
          lastMessage: message,
          lastMessageAt: message.createdAt,
        });
      }
    );

    const unsubTypingStart = socketService.on(
      SOCKET_EVENTS.TYPING_START,
      ({ chatId, userId: uid, name }) => {
        if (chatId) setTyping(chatId, uid, name, true);
      }
    );

    const unsubTypingStop = socketService.on(
      SOCKET_EVENTS.TYPING_STOP,
      ({ chatId, userId: uid }) => {
        if (chatId) setTyping(chatId, uid, null, false);
      }
    );

    return () => {
      unsubMessage?.();
      unsubNewMessage?.();
      unsubTypingStart?.();
      unsubTypingStop?.();
    };
  }, [socket, userId]);

  // ============================================
  // Call Listeners
  // ============================================
  useEffect(() => {
    if (!socket) return;

    const setIncomingCall = useCallStore.getState().setIncomingCall;
    const setCallStatus = useCallStore.getState().setCallStatus;

    const unsubVoice = socketService.on(
      SOCKET_EVENTS.CALL_VOICE_INCOMING,
      (data) => {
        setIncomingCall({ ...data, type: 'VOICE' });
        setCallStatus('ringing');
        router.push({
          pathname: '/call/incoming',
          params: {
            callId: data.callId,
            callerId: data.callerId,
            callerName: data.callerName,
            callerImage: data.callerImage,
            type: 'VOICE',
          },
        });
      }
    );

    const unsubVideo = socketService.on(
      SOCKET_EVENTS.CALL_VIDEO_INCOMING,
      (data) => {
        setIncomingCall({ ...data, type: 'VIDEO' });
        setCallStatus('ringing');
        router.push({
          pathname: '/call/incoming',
          params: {
            callId: data.callId,
            callerId: data.callerId,
            callerName: data.callerName,
            callerImage: data.callerImage,
            type: 'VIDEO',
          },
        });
      }
    );

    return () => {
      unsubVoice?.();
      unsubVideo?.();
    };
  }, [socket, router]);

  // ============================================
  // Notification Listener
  // ============================================
  useEffect(() => {
    if (!socket) return;

    const incrementNotificationCount =
      useUIStore.getState().incrementNotificationCount;
    const showToast = useUIStore.getState().showToast;

    const unsub = socketService.on('notification', (notif) => {
      incrementNotificationCount?.();
      if (notif?.title && showToast) {
        showToast(notif.title, 'info');
      }
    });

    return () => unsub?.();
  }, [socket]);

  return (
    <SocketContext.Provider
      value={{ socket, isConnected, emit: socketService.emit }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export default SocketContext;