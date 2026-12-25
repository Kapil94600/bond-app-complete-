// ============================================
// Chat Detail Screen — Full Featured (FULLY FIXED)
// ============================================

import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Modal,
  Animated,
  Keyboard,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';

import { Avatar, Loader } from '../../src/components/ui';
import MessageBubble from '../../src/components/chat/MessageBubble';
import ChatInput from '../../src/components/chat/ChatInput';
import MediaPicker from '../../src/components/chat/MediaPicker';
import useAuthStore from '../../src/store/authStore';
import useChatStore from '../../src/store/chatStore';
import chatService from '../../src/services/chat.service';
import socketService from '../../src/services/socket.service';
import uploadService from '../../src/services/upload.service';
import { SOCKET_EVENTS } from '../../src/utils/constants';
import colors from '../../src/utils/colors';
import { formatNumber } from '../../src/utils/format';

export default function ChatDetailScreen() {
  const params = useLocalSearchParams();
  const router = useRouter();

  // ✅ Robust param extraction
  const chatId = params?.id || params?.chatId || null;
  console.log('🔍 Chat ID from params:', chatId, 'params:', params);

  const user = useAuthStore((s) => s.user);
  const myId = user?.id || user?._id;
  const isGirl = user?.role === 'GIRL';

  const messages = useChatStore((s) => s.messages[chatId]) || [];
  const setMessages = useChatStore((s) => s.setMessages);
  const addMessage = useChatStore((s) => s.addMessage);
  const setActiveChat = useChatStore((s) => s.setActiveChat);

  const [loading, setLoading] = useState(true);
  const [chat, setChat] = useState(null);
  const [isTyping, setIsTyping] = useState(false);
  const [mediaPickerVisible, setMediaPickerVisible] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [replyTo, setReplyTo] = useState(null);
  const [actionMessage, setActionMessage] = useState(null);
  const [actionVisible, setActionVisible] = useState(false);

  // ✅ Chat costs
  const [costs, setCosts] = useState({
    messageCost: 1,
    mediaCost: 5,
    girlEarningPercent: 50,
  });

  // ✅ Toast for coin deduction
  const toastAnim = useRef(new Animated.Value(0)).current;
  const [toastMessage, setToastMessage] = useState('');

  // ✅ Keyboard height tracking
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  const flatListRef = useRef(null);
  const isMountedRef = useRef(true);
  const hasLoadedRef = useRef(false);

  // ============================================
  // ✅ Keyboard listeners (Android fix)
  // ============================================
  useEffect(() => {
    const showSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      (e) => {
        setKeyboardHeight(e.endCoordinates.height);
      }
    );
    const hideSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => {
        setKeyboardHeight(0);
      }
    );

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  // ============================================
  // Show toast helper
  // ============================================
  const showToast = useCallback(
    (msg) => {
      setToastMessage(msg);
      toastAnim.setValue(0);
      Animated.sequence([
        Animated.timing(toastAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.delay(1800),
        Animated.timing(toastAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    },
    [toastAnim]
  );

  // ============================================
  // Fetch chat costs
  // ============================================
  useEffect(() => {
    const fetchCosts = async () => {
      try {
        const res = await chatService.getChatCosts();
        const data = res.data?.data || res.data || {};
        setCosts({
          messageCost: data.messageCost || 1,
          mediaCost: data.mediaCost || 5,
          girlEarningPercent: data.girlEarningPercent || 50,
        });
      } catch (e) {
        console.log('⚠️ Failed to fetch chat costs, using defaults');
      }
    };
    fetchCosts();
  }, []);

  // ============================================
  // ✅ Load Chat + Messages (ONLY if chatId valid)
  // ============================================
  useEffect(() => {
    isMountedRef.current = true;

    // ✅ Guard: if no chatId, don't proceed
    if (!chatId) {
      console.log('❌ No chatId in params');
      setError('Invalid chat ID');
      setLoading(false);
      return;
    }

    if (hasLoadedRef.current) {
      setLoading(false);
      return;
    }

    const loadChat = async () => {
      try {
        const [chatRes, messagesRes] = await Promise.allSettled([
          chatService.getChatById(chatId),
          chatService.getMessages(chatId, { limit: 50 }),
        ]);

        if (!isMountedRef.current) return;

        if (chatRes.status === 'fulfilled') {
          const chatData = chatRes.value?.data?.data || chatRes.value?.data;
          if (chatData) {
            setChat(chatData);
            setActiveChat(chatData);
          }
        }

        if (messagesRes.status === 'fulfilled') {
          const res = messagesRes.value;
          let messagesData =
            res?.data?.data?.data ||
            res?.data?.data ||
            res?.data ||
            [];

          if (!Array.isArray(messagesData)) {
            messagesData = [];
          }

          const cached = useChatStore.getState().messages[chatId] || [];
          if (messagesData.length > 0 || cached.length === 0) {
            setMessages(chatId, messagesData);
          }
        }

        chatService.markAsRead(chatId).catch(() => {});
        hasLoadedRef.current = true;
      } catch (err) {
        console.error('❌ Load chat error:', err);
        if (isMountedRef.current) {
          setError(err.response?.data?.message || 'Could not load chat');
        }
      } finally {
        if (isMountedRef.current) setLoading(false);
      }
    };

    loadChat();

    return () => {
      isMountedRef.current = false;
    };
  }, [chatId, setMessages, setActiveChat]);

  // ============================================
  // ✅ Socket Setup (with proper chatId guard)
  // ============================================
  useEffect(() => {
    // ✅ Guard: skip if no chatId
    if (!chatId) {
      console.log('⚠️ Socket setup skipped — no chatId');
      return;
    }

    let cancelled = false;
    const unsubs = [];

    const setupSocket = async () => {
      const connected = await socketService.waitForConnection(3000);

      if (cancelled) return;

      if (!connected) {
        console.warn('⚠️ Socket not connected — chat may not sync live');
      }

      // ✅ Emit join with valid chatId
      console.log('🔌 Joining chat room:', chatId);
      socketService.emit(SOCKET_EVENTS.CHAT_JOIN, { chatId });

      const unsubMessage = socketService.on(
        SOCKET_EVENTS.CHAT_MESSAGE,
        (message) => {
          if (message?.chatId === chatId) {
            setTimeout(() => {
              flatListRef.current?.scrollToEnd({ animated: true });
            }, 100);
          }
        }
      );
      unsubs.push(unsubMessage);

      const unsubTypingStart = socketService.on(
        SOCKET_EVENTS.TYPING_START,
        ({ chatId: cid, userId: uid }) => {
          if (cid === chatId && uid !== myId) setIsTyping(true);
        }
      );
      unsubs.push(unsubTypingStart);

      const unsubTypingStop = socketService.on(
        SOCKET_EVENTS.TYPING_STOP,
        ({ chatId: cid }) => {
          if (cid === chatId) setIsTyping(false);
        }
      );
      unsubs.push(unsubTypingStop);
    };

    setupSocket();

    return () => {
      cancelled = true;
      // ✅ Only emit leave if chatId is valid
      if (chatId) {
        console.log('🔌 Leaving chat room:', chatId);
        socketService.emit(SOCKET_EVENTS.CHAT_LEAVE, { chatId });
      }
      unsubs.forEach((fn) => {
        if (typeof fn === 'function') fn();
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chatId, myId, isGirl]);

  // ============================================
  // Send Message
  // ============================================
  const handleSend = useCallback(
    (content) => {
      if (!content || !content.trim()) return;

      // ✅ Guard
      if (!chatId) {
        Alert.alert('Error', 'Chat ID missing');
        return;
      }

      // ✅ Show coin deduction toast for non-girl users
      if (!isGirl && costs.messageCost > 0) {
        showToast(`-${costs.messageCost} coin sent`);
      }

      const tempId = `temp-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2)}`;

      addMessage(chatId, {
        id: tempId,
        chatId,
        content: content.trim(),
        type: 'TEXT',
        senderId: myId,
        createdAt: new Date().toISOString(),
        isPending: true,
        replyToId: replyTo?.id || null,
        coinCost: !isGirl ? costs.messageCost : 0,
      });

      socketService.emit(SOCKET_EVENTS.CHAT_MESSAGE, {
        chatId,
        content: content.trim(),
        type: 'TEXT',
        replyToId: replyTo?.id || null,
        tempId,
      });

      socketService.emit(SOCKET_EVENTS.TYPING_STOP, { chatId });

      setReplyTo(null);

      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    },
    [chatId, myId, addMessage, replyTo, isGirl, costs.messageCost, showToast]
  );

  // ============================================
  // Typing
  // ============================================
  const handleTyping = useCallback(
    (isTypingNow) => {
      if (!chatId) return;

      if (isTypingNow) {
        socketService.emit(SOCKET_EVENTS.TYPING_START, { chatId });
      } else {
        socketService.emit(SOCKET_EVENTS.TYPING_STOP, { chatId });
      }
    },
    [chatId]
  );

  // ============================================
  // Media
  // ============================================
  const handleMediaSelect = async (type) => {
    if (!chatId) return;

    try {
      if (type === 'gallery') {
        const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!perm.granted) {
          Alert.alert('Permission needed', 'Allow photo access');
          return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          quality: 0.8,
        });

        if (!result.canceled && result.assets[0]) {
          await uploadAndSend(result.assets[0], 'IMAGE');
        }
      } else if (type === 'camera') {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted) {
          Alert.alert('Permission needed', 'Allow camera access');
          return;
        }

        const result = await ImagePicker.launchCameraAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          quality: 0.8,
        });

        if (!result.canceled && result.assets[0]) {
          await uploadAndSend(result.assets[0], 'IMAGE');
        }
      }
    } catch (err) {
      console.error('Media picker error:', err);
      Alert.alert('Error', 'Failed to pick media');
    }
  };

  const uploadAndSend = async (asset, messageType) => {
    if (!chatId) return;

    setUploading(true);
    const tempId = `temp-${Date.now()}`;

    if (!isGirl && costs.mediaCost > 0) {
      showToast(`-${costs.mediaCost} coins sent`);
    }

    try {
      const upload = await uploadService.uploadChatMedia({
        uri: asset.uri,
        mimeType: asset.mimeType || 'image/jpeg',
        fileName: asset.fileName,
        type: messageType.toLowerCase(),
      });

      addMessage(chatId, {
        id: tempId,
        chatId,
        content: '',
        type: messageType,
        mediaUrl: asset.uri,
        senderId: myId,
        createdAt: new Date().toISOString(),
        isPending: true,
        coinCost: !isGirl ? costs.mediaCost : 0,
      });

      socketService.emit(SOCKET_EVENTS.CHAT_MESSAGE, {
        chatId,
        content: '',
        type: messageType,
        mediaUrl: upload.url,
        tempId,
      });
    } catch (err) {
      console.error('Upload error:', err);
      Alert.alert('Upload Failed', 'Try again');
    } finally {
      setUploading(false);
    }
  };

  // ============================================
  // Message Actions
  // ============================================
  const handleLongPress = (message) => {
    setActionMessage(message);
    setActionVisible(true);
  };

  const handleReply = () => {
    setReplyTo(actionMessage);
    setActionVisible(false);
  };

  const handleReact = async (message, emoji) => {
    setActionVisible(false);
    try {
      await chatService.addReaction(message.id, { reaction: emoji });
    } catch (e) {
      Alert.alert('Error', 'Failed to add reaction');
    }
  };

  const handleDeleteForMe = async () => {
    try {
      await chatService.deleteMessageForMe(actionMessage.id);
      setMessages(
        chatId,
        messages.filter((m) => m.id !== actionMessage.id)
      );
      setActionVisible(false);
    } catch (e) {
      Alert.alert('Error', 'Failed to delete');
    }
  };

  const handleDeleteForAll = async () => {
    try {
      await chatService.deleteMessageForAll(actionMessage.id);
      setMessages(
        chatId,
        messages.map((m) =>
          m.id === actionMessage.id
            ? {
                ...m,
                isDeletedForAll: true,
                content: 'This message was deleted',
              }
            : m
        )
      );
      setActionVisible(false);
    } catch (e) {
      Alert.alert('Error', 'Failed to delete');
    }
  };

  // ============================================
  // Header Info
  // ============================================
  const otherUser =
    chat?.type === 'DIRECT'
      ? chat?.participants?.find((p) => p.userId !== myId)?.user
      : null;

  const chatName =
    chat?.type === 'GROUP' ? chat?.name : otherUser?.name || 'Chat';
  const chatImage =
    chat?.type === 'GROUP' ? chat?.image : otherUser?.profileImage;

  // ============================================
  // Loading
  // ============================================
  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <Loader text="Loading chat..." />
      </SafeAreaView>
    );
  }

  // ============================================
  // Error
  // ============================================
  if (error || !chatId) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons
            name="alert-circle-outline"
            size={48}
            color={colors.error}
          />
          <Text style={styles.errorText}>{error || 'Invalid chat'}</Text>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.errorBtn}
          >
            <Text style={styles.errorBtnText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* ============================================
          Header
      ============================================ */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backBtn}
        >
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.headerCenter}
          onPress={() =>
            otherUser &&
            router.push(`/girl/${otherUser?._id || otherUser?.id}`)
          }
        >
          <Avatar
            source={chatImage}
            name={chatName}
            size="sm"
            online={otherUser?.isOnline}
          />
          <View style={styles.headerInfo}>
            <Text style={styles.headerName} numberOfLines={1}>
              {chatName}
            </Text>
            <Text style={styles.headerStatus}>
              {isTyping
                ? 'typing...'
                : otherUser?.isOnline
                ? 'Online'
                : 'Offline'}
            </Text>
          </View>
        </TouchableOpacity>

        {isGirl && (
          <View style={styles.earningBadge}>
            <Ionicons name="diamond" size={12} color={colors.gold} />
            <Text style={styles.earningBadgeText}>
              {costs.girlEarningPercent}%
            </Text>
          </View>
        )}

        <TouchableOpacity style={styles.headerAction}>
          <Ionicons name="call" size={22} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Coin info bar */}
      {!isGirl && costs.messageCost > 0 && (
        <View style={styles.coinInfoBar}>
          <Ionicons name="information-circle" size={14} color={colors.info} />
          <Text style={styles.coinInfoText}>
            {costs.messageCost} coin per message • {costs.mediaCost} coins per
            media
          </Text>
        </View>
      )}

      {/* ============================================
          ✅ KeyboardAvoidingView wraps messages + input
      ============================================ */}
     <KeyboardAvoidingView
  style={styles.flex}
  behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
  keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
  enabled={true}
>
        {/* Messages */}
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item, index) => item.id || `msg-${index}`}
          renderItem={({ item }) => (
            <MessageBubble
              message={item}
              isMine={item.senderId === myId}
              onLongPress={handleLongPress}
              onReact={handleReact}
              replyToMessage={
                item.replyToId
                  ? messages.find((m) => m.id === item.replyToId)
                  : null
              }
            />
          )}
          contentContainerStyle={styles.messagesList}
          onContentSizeChange={() =>
            flatListRef.current?.scrollToEnd({ animated: false })
          }
          onLayout={() =>
            flatListRef.current?.scrollToEnd({ animated: false })
          }
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          initialNumToRender={20}
          maxToRenderPerBatch={10}
          windowSize={10}
          removeClippedSubviews
          ListEmptyComponent={() => (
            <View style={styles.emptyChat}>
              <Ionicons
                name="chatbubbles-outline"
                size={48}
                color={colors.textLight}
              />
              <Text style={styles.emptyChatText}>
                No messages yet. Say hi! 👋
              </Text>
              {!isGirl && costs.messageCost > 0 && (
                <Text style={styles.emptyChatHint}>
                  Each message costs {costs.messageCost} coin
                  {costs.messageCost > 1 ? 's' : ''}
                </Text>
              )}
            </View>
          )}
        />

        {/* Input */}
        <ChatInput
          onSend={handleSend}
          onTyping={handleTyping}
          onMediaPress={() => setMediaPickerVisible(true)}
          uploading={uploading}
          replyTo={replyTo}
          onCancelReply={() => setReplyTo(null)}
        />
      </KeyboardAvoidingView>

      {/* Toast */}
      {toastMessage ? (
        <Animated.View
          style={[
            styles.toast,
            {
              opacity: toastAnim,
              transform: [
                {
                  translateY: toastAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [20, 0],
                  }),
                },
              ],
              bottom: keyboardHeight > 0 ? keyboardHeight + 90 : 100,
            },
          ]}
        >
          <Ionicons name="diamond" size={14} color={colors.gold} />
          <Text style={styles.toastText}>{toastMessage}</Text>
        </Animated.View>
      ) : null}

      {/* Media Picker */}
      <MediaPicker
        visible={mediaPickerVisible}
        onClose={() => setMediaPickerVisible(false)}
        onSelect={handleMediaSelect}
      />

      {/* Action Sheet */}
      <Modal
        visible={actionVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setActionVisible(false)}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => setActionVisible(false)}
          style={styles.actionOverlay}
        >
          <View style={styles.actionSheet}>
            <TouchableOpacity
              style={styles.actionItem}
              onPress={handleReply}
            >
              <Ionicons name="arrow-undo" size={20} color={colors.text} />
              <Text style={styles.actionText}>Reply</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionItem}
              onPress={handleDeleteForMe}
            >
              <Ionicons
                name="trash-outline"
                size={20}
                color={colors.warning}
              />
              <Text style={[styles.actionText, { color: colors.warning }]}>
                Delete for me
              </Text>
            </TouchableOpacity>

            {actionMessage?.senderId === myId && (
              <TouchableOpacity
                style={styles.actionItem}
                onPress={handleDeleteForAll}
              >
                <Ionicons name="trash" size={20} color={colors.error} />
                <Text style={[styles.actionText, { color: colors.error }]}>
                  Delete for everyone
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
    backgroundColor: colors.white,
    gap: 8,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerInfo: { flex: 1 },
  headerName: { fontSize: 16, fontWeight: '700', color: colors.text },
  headerStatus: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 1,
  },
  headerAction: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primaryBg,
    alignItems: 'center',
    justifyContent: 'center',
  },

  earningBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: colors.warningBg,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.warning + '40',
    marginRight: 4,
  },
  earningBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.warning,
  },

  coinInfoBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 6,
    backgroundColor: colors.infoBg,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  coinInfoText: {
    fontSize: 11,
    color: colors.info,
    fontWeight: '600',
  },

  messagesList: { paddingVertical: 12, flexGrow: 1 },
  emptyChat: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    gap: 12,
  },
  emptyChatText: {
    fontSize: 14,
    color: colors.textLight,
    fontWeight: '500',
  },
  emptyChatHint: {
    fontSize: 12,
    color: colors.textLight,
    fontWeight: '500',
    marginTop: 4,
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    gap: 16,
  },
  errorText: {
    fontSize: 15,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  errorBtn: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: colors.primary,
    borderRadius: 12,
  },
  errorBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textWhite,
  },

  toast: {
    position: 'absolute',
    bottom: 100,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: 'rgba(15, 23, 42, 0.95)',
    borderRadius: 999,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  toastText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textWhite,
  },

  actionOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  actionSheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingVertical: 12,
    paddingHorizontal: 8,
    paddingBottom: 32,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  actionText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
  },
});