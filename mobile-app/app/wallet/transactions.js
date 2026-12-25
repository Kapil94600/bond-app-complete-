// ============================================
// Transactions List Screen — Coins Only
// ============================================

import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';

import AppHeader from '../../src/components/common/AppHeader';
import { EmptyState, ListSkeleton, Card } from '../../src/components/ui';
import TransactionItem from '../../src/components/wallet/TransactionItem';
import walletService from '../../src/services/wallet.service';
import colors from '../../src/utils/colors';

export default function TransactionsScreen() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const fetchTransactions = useCallback(
    async (pageNum, reset = false) => {
      try {
        const res = await walletService.getTransactions({
          page: pageNum,
          limit: 20,
          type: filter !== 'all' ? filter : undefined,
        });

        const newData = res.data?.data || [];

        if (reset) {
          setTransactions(newData);
        } else {
          setTransactions((prev) => [...prev, ...newData]);
        }

        setHasMore(res.data?.pagination?.hasNext || false);
      } catch (error) {
        console.error('Fetch transactions error:', error);
      } finally {
        setLoading(false);
      }
    },
    [filter]
  );

  useEffect(() => {
    setLoading(true);
    setPage(1);
    fetchTransactions(1, true);
  }, [filter, fetchTransactions]);

  const onRefresh = async () => {
    setRefreshing(true);
    setPage(1);
    await fetchTransactions(1, true);
    setRefreshing(false);
  };

  const onEndReached = () => {
    if (hasMore && !loading) {
      const next = page + 1;
      setPage(next);
      fetchTransactions(next);
    }
  };

  const filters = [
    { id: 'all', label: 'All' },
    { id: 'CREDIT', label: 'Earned' },
    { id: 'DEBIT', label: 'Spent' },
  ];

  return (
    <View style={styles.container}>
      <AppHeader title="Transactions" showBack />

      <View style={styles.filtersWrapper}>
        {filters.map((f) => (
          <TouchableOpacity
            key={f.id}
            onPress={() => setFilter(f.id)}
            style={[
              styles.filterChip,
              filter === f.id && styles.filterChipActive,
            ]}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.filterChipText,
                filter === f.id && styles.filterChipTextActive,
              ]}
            >
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <ListSkeleton count={6} />
      ) : transactions.length === 0 ? (
        <EmptyState
          icon="receipt-outline"
          title="No transactions"
          description="Your coin history will appear here"
        />
      ) : (
        <FlatList
          data={transactions}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <Card style={styles.txCard}>
              <TransactionItem transaction={item} />
            </Card>
          )}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
          onEndReached={onEndReached}
          onEndReachedThreshold={0.5}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  filtersWrapper: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: colors.backgroundSecondary,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  filterChipTextActive: { color: colors.textWhite },
  list: { paddingHorizontal: 20, paddingBottom: 100 },
  txCard: {
    marginBottom: 10,
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
});