// ============================================
// Subscription Screen
// ============================================

import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import AppHeader from '../src/components/common/AppHeader';
import { Loader, EmptyState, Badge, Button } from '../src/components/ui';
import subscriptionService from '../src/services/subscription.service';
import colors from '../src/utils/colors';
import { formatCurrency } from '../src/utils/format';

export default function SubscriptionScreen() {
  const [plans, setPlans] = useState([]);
  const [active, setActive] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [purchasing, setPurchasing] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      const [plansRes, myRes] = await Promise.allSettled([
        subscriptionService.getPlans(),
        subscriptionService.getMySubscription(),
      ]);

      setPlans(plansRes.status === 'fulfilled' ? plansRes.value.data || [] : []);
      setActive(
        myRes.status === 'fulfilled' ? myRes.value?.data || null : null
      );
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  const handleSubscribe = async (plan) => {
    Alert.alert(
      'Subscribe',
      `Subscribe to ${plan.name} for ${formatCurrency(plan.price)}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Subscribe',
          onPress: async () => {
            setPurchasing(plan.id);
            try {
              await subscriptionService.subscribe(plan.id, false);
              Alert.alert('Success! 🎉', 'Subscription activated');
              fetchData();
            } catch (error) {
              Alert.alert(
                'Failed',
                error.response?.data?.message || 'Try again'
              );
            } finally {
              setPurchasing(null);
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <AppHeader title="Subscription" showBack />
        <Loader text="Loading..." />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <AppHeader title="Subscription" showBack />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
      >
        {active && (
          <LinearGradient colors={colors.gradientMixed} style={styles.activeCard}>
            <View style={styles.activeTop}>
              <Ionicons name="crown" size={28} color={colors.warning} />
              <Badge label="ACTIVE" variant="success" size="sm" dot />
            </View>
            <Text style={styles.activeName}>{active.plan?.name}</Text>
            <Text style={styles.activeDate}>
              Valid until {new Date(active.endDate).toLocaleDateString()}
            </Text>
          </LinearGradient>
        )}

        <Text style={styles.sectionTitle}>Choose a Plan</Text>

        {plans.length === 0 ? (
          <EmptyState
            icon="crown"
            title="No plans available"
            description="Check back later"
          />
        ) : (
          plans.map((plan) => (
            <View
              key={plan.id}
              style={[
                styles.planCard,
                plan.isPopular && styles.planCardPopular,
              ]}
            >
              {plan.isPopular && (
                <View style={styles.popularBadge}>
                  <Ionicons name="flame" size={11} color={colors.textWhite} />
                  <Text style={styles.popularText}>POPULAR</Text>
                </View>
              )}
              <View style={styles.planHeader}>
                <View>
                  <Text style={styles.planName}>{plan.name}</Text>
                  <Text style={styles.planDuration}>{plan.duration}</Text>
                </View>
                <Text style={styles.planPrice}>
                  {formatCurrency(plan.price)}
                </Text>
              </View>
              <View style={styles.planFeatures}>
                {plan.freeMessages > 0 && (
                  <Text style={styles.feature}>
                    ✓ {plan.freeMessages} messages
                  </Text>
                )}
                {plan.freeVoiceMinutes > 0 && (
                  <Text style={styles.feature}>
                    ✓ {plan.freeVoiceMinutes} voice min
                  </Text>
                )}
                {plan.freeVideoMinutes > 0 && (
                  <Text style={styles.feature}>
                    ✓ {plan.freeVideoMinutes} video min
                  </Text>
                )}
                {plan.bonusCoins > 0 && (
                  <Text style={styles.feature}>
                    ✓ {plan.bonusCoins} bonus coins
                  </Text>
                )}
                {plan.prioritySupport && (
                  <Text style={styles.feature}>✓ Priority support</Text>
                )}
                {plan.adFree && <Text style={styles.feature}>✓ Ad free</Text>}
              </View>
              <Button
                title={purchasing === plan.id ? 'Processing...' : 'Subscribe'}
                onPress={() => handleSubscribe(plan)}
                loading={purchasing === plan.id}
                fullWidth
                variant={plan.isPopular ? 'primary' : 'outline'}
              />
            </View>
          ))
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 20 },
  activeCard: { padding: 20, borderRadius: 20, marginBottom: 24 },
  activeTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  activeName: { fontSize: 22, fontWeight: '800', color: colors.textWhite },
  activeDate: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  planCard: {
    padding: 20,
    backgroundColor: colors.card,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: colors.borderLight,
    marginBottom: 16,
    position: 'relative',
  },
  planCardPopular: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryBg,
  },
  popularBadge: {
    position: 'absolute',
    top: -8,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 3,
    backgroundColor: colors.warning,
    borderRadius: 999,
  },
  popularText: {
    fontSize: 9,
    fontWeight: '900',
    color: colors.textWhite,
    letterSpacing: 0.5,
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  planName: { fontSize: 20, fontWeight: '800', color: colors.text },
  planDuration: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '600',
    marginTop: 2,
  },
  planPrice: { fontSize: 24, fontWeight: '900', color: colors.primary },
  planFeatures: { gap: 4, marginBottom: 16 },
  feature: {
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: '500',
  },
});