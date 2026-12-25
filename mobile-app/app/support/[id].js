// ============================================
// Support Ticket Detail Screen
// ============================================

import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

import AppHeader from '../../src/components/common/AppHeader';
import { Loader, Badge } from '../../src/components/ui';
import api from '../../src/services/api';
import colors from '../../src/utils/colors';
import { timeAgo, formatDateTime } from '../../src/utils/format';

export default function SupportTicketDetail() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const fetchTicket = useCallback(async () => {
    try {
      const res = await api.get(`/support/${id}`);
      setTicket(res.data?.data);
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Could not load ticket');
      router.back();
    } finally {
      setLoading(false);
    }
  }, [id, router]);

  useEffect(() => {
    fetchTicket();
  }, [fetchTicket]);

  const handleSend = async () => {
    if (!message.trim()) return;

    setSending(true);
    try {
      await api.post(`/support/${id}/message`, { message: message.trim() });
      setMessage('');
      await fetchTicket();
    } catch (error) {
      Alert.alert('Error', 'Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const statusColor = (s) =>
    s === 'OPEN'
      ? 'warning'
      : s === 'RESOLVED' || s === 'CLOSED'
      ? 'success'
      : 'info';

  if (loading) {
    return (
      <View style={styles.container}>
        <AppHeader title="Ticket" showBack />
        <Loader text="Loading ticket..." />
      </View>
    );
  }

  if (!ticket) return null;

  return (
    <View style={styles.container}>
      <AppHeader
        title={ticket.subject}
        subtitle={ticket.ticketNumber}
        showBack
        rightComponent={
          <Badge
            label={ticket.status}
            variant={statusColor(ticket.status)}
            size="sm"
            dot
          />
        }
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.originalCard}>
            <View style={styles.originalHeader}>
              <Text style={styles.originalLabel}>Your issue</Text>
              <Text style={styles.originalTime}>
                {formatDateTime(ticket.createdAt)}
              </Text>
            </View>
            <Text style={styles.originalText}>{ticket.description}</Text>
          </View>

          {ticket.messages?.length > 0 && (
            <View style={styles.conversation}>
              <Text style={styles.sectionLabel}>Conversation</Text>
              {ticket.messages.map((msg) => {
                const isAdmin = msg.senderRole === 'ADMIN';
                return (
                  <View
                    key={msg.id}
                    style={[
                      styles.messageWrapper,
                      isAdmin && styles.messageWrapperAdmin,
                    ]}
                  >
                    <View style={styles.messageHeader}>
                      <Text style={styles.messageSender}>
                        {isAdmin ? 'Support Team' : 'You'}
                      </Text>
                      <Text style={styles.messageTime}>
                        {timeAgo(msg.createdAt)}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.messageBubble,
                        isAdmin ? styles.bubbleAdmin : styles.bubbleUser,
                      ]}
                    >
                      <Text
                        style={[
                          styles.messageText,
                          isAdmin && styles.messageTextAdmin,
                        ]}
                      >
                        {msg.message}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </ScrollView>

        {ticket.status !== 'CLOSED' && (
          <SafeAreaView edges={['bottom']} style={styles.inputWrapper}>
            <TextInput
              placeholder="Type your reply..."
              value={message}
              onChangeText={setMessage}
              style={styles.input}
              placeholderTextColor={colors.textLight}
              multiline
              maxLength={2000}
            />
            <TouchableOpacity
              onPress={handleSend}
              disabled={!message.trim() || sending}
              style={[
                styles.sendBtn,
                (!message.trim() || sending) && styles.sendBtnDisabled,
              ]}
            >
              <Ionicons
                name={sending ? 'hourglass' : 'send'}
                size={20}
                color={colors.textWhite}
              />
            </TouchableOpacity>
          </SafeAreaView>
        )}
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  originalCard: {
    padding: 16,
    backgroundColor: colors.backgroundSecondary,
    borderRadius: 16,
    marginBottom: 24,
  },
  originalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  originalLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  originalTime: { fontSize: 10, color: colors.textLight },
  originalText: { fontSize: 14, color: colors.text, lineHeight: 20 },
  conversation: { gap: 16 },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  messageWrapper: { gap: 6 },
  messageWrapperAdmin: { alignItems: 'flex-end' },
  messageHeader: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  messageSender: { fontSize: 12, fontWeight: '700', color: colors.text },
  messageTime: { fontSize: 10, color: colors.textLight },
  messageBubble: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    maxWidth: '85%',
  },
  bubbleUser: {
    backgroundColor: colors.backgroundSecondary,
    borderBottomLeftRadius: 4,
  },
  bubbleAdmin: {
    backgroundColor: colors.primary,
    borderBottomRightRadius: 4,
  },
  messageText: { fontSize: 14, color: colors.text, lineHeight: 20 },
  messageTextAdmin: { color: colors.textWhite },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
  },
  input: {
    flex: 1,
    backgroundColor: colors.backgroundSecondary,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.text,
    maxHeight: 100,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: { backgroundColor: colors.border },
});