// ============================================
// Support Screen — Tickets List + Create
// ============================================

import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import AppHeader from '../src/components/common/AppHeader';
import { Loader, EmptyState, Button, Badge } from '../src/components/ui';
import api from '../src/services/api';
import colors from '../src/utils/colors';
import { timeAgo } from '../src/utils/format';

export default function SupportScreen() {
  const router = useRouter();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('OTHER');
  const [creating, setCreating] = useState(false);

  const fetchTickets = useCallback(async () => {
    try {
      const res = await api.get('/support/my-tickets');
      setTickets(res.data?.data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchTickets();
    setRefreshing(false);
  };

  const handleCreate = async () => {
    if (!subject.trim() || !description.trim()) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    setCreating(true);
    try {
      await api.post('/support', {
        subject: subject.trim(),
        description: description.trim(),
        category,
        priority: 'MEDIUM',
      });
      Alert.alert('Success', 'Ticket created');
      setShowCreate(false);
      setSubject('');
      setDescription('');
      fetchTickets();
    } catch (e) {
      Alert.alert('Error', e.response?.data?.message || 'Failed');
    } finally {
      setCreating(false);
    }
  };

  const statusColor = (s) =>
    s === 'OPEN' ? 'warning' : s === 'RESOLVED' || s === 'CLOSED' ? 'success' : 'info';

  const renderItem = ({ item }) => (
    <TouchableOpacity
      onPress={() => router.push(`/support/${item.id}`)}
      style={styles.card}
      activeOpacity={0.7}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.ticketNumber}>{item.ticketNumber}</Text>
        <Badge label={item.status} variant={statusColor(item.status)} size="sm" dot />
      </View>
      <Text style={styles.subject} numberOfLines={1}>
        {item.subject}
      </Text>
      <Text style={styles.preview} numberOfLines={2}>
        {item.description}
      </Text>
      <Text style={styles.time}>{timeAgo(item.createdAt)}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <AppHeader
        title="Support"
        showBack
        rightIcon="add"
        onRightPress={() => setShowCreate(true)}
      />

      {loading ? (
        <Loader text="Loading..." />
      ) : tickets.length === 0 ? (
        <EmptyState
          icon="help-circle-outline"
          title="No support tickets"
          description="Create a ticket if you need help"
          actionLabel="New Ticket"
          onAction={() => setShowCreate(true)}
        />
      ) : (
        <FlatList
          data={tickets}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[colors.primary]}
            />
          }
        />
      )}

      <Modal
        visible={showCreate}
        transparent
        animationType="slide"
        onRequestClose={() => setShowCreate(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>New Support Ticket</Text>
              <TouchableOpacity onPress={() => setShowCreate(false)}>
                <Ionicons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>

            <TextInput
              placeholder="Subject"
              value={subject}
              onChangeText={setSubject}
              style={styles.input}
              placeholderTextColor={colors.textLight}
              maxLength={200}
            />

            <TextInput
              placeholder="Describe your issue..."
              value={description}
              onChangeText={setDescription}
              style={[styles.input, styles.textarea]}
              placeholderTextColor={colors.textLight}
              multiline
              maxLength={2000}
            />

            <Button
              title="Create Ticket"
              onPress={handleCreate}
              loading={creating}
              fullWidth
              size="lg"
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  list: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 40 },
  card: {
    padding: 16,
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.borderLight,
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  ticketNumber: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.textLight,
    letterSpacing: 0.5,
  },
  subject: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 4,
  },
  preview: { fontSize: 13, color: colors.textSecondary, lineHeight: 18 },
  time: { fontSize: 11, color: colors.textLight, marginTop: 8 },
  modalOverlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    paddingBottom: 40,
    gap: 12,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  modalTitle: { fontSize: 18, fontWeight: '800', color: colors.text },
  input: {
    backgroundColor: colors.backgroundSecondary,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 14,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
  },
  textarea: { minHeight: 100, textAlignVertical: 'top' },
});