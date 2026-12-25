// ============================================
// Girl Onboarding — Submit Request (Premium Redesign)
// ============================================

import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Animated,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import AppHeader from '../../src/components/common/AppHeader';
import { Input } from '../../src/components/ui';
import girlRequestService from '../../src/services/girlRequest.service';
import useAuthStore from '../../src/store/authStore';
import colors from '../../src/utils/colors';
import { formatCurrency } from '../../src/utils/format';

const STEPS = [
  { id: 0, label: 'About', icon: 'person-outline' },
  { id: 1, label: 'Skills', icon: 'sparkles-outline' },
  { id: 2, label: 'Rate', icon: 'cash-outline' },
  { id: 3, label: 'Review', icon: 'checkmark-circle-outline' },
];

const ALL_CATEGORIES = [
  { id: 'Chat', icon: 'chatbubble-outline' },
  { id: 'Voice Call', icon: 'call-outline' },
  { id: 'Video Call', icon: 'videocam-outline' },
  { id: 'Friendship', icon: 'people-outline' },
  { id: 'Dating', icon: 'heart-outline' },
  { id: 'Entertainment', icon: 'film-outline' },
  { id: 'Lifestyle', icon: 'cafe-outline' },
  { id: 'Music', icon: 'musical-notes-outline' },
  { id: 'Movies', icon: 'videocam-outline' },
  { id: 'Gaming', icon: 'game-controller-outline' },
  { id: 'Fitness', icon: 'barbell-outline' },
  { id: 'Travel', icon: 'airplane-outline' },
];

const ALL_LANGUAGES = [
  { id: 'Hindi', native: 'हिन्दी' },
  { id: 'English', native: 'English' },
  { id: 'Punjabi', native: 'ਪੰਜਾਬੀ' },
  { id: 'Marathi', native: 'मराठी' },
  { id: 'Tamil', native: 'தமிழ்' },
  { id: 'Telugu', native: 'తెలుగు' },
  { id: 'Bengali', native: 'বাংলা' },
  { id: 'Gujarati', native: 'ગુજરાતી' },
  { id: 'Kannada', native: 'ಕನ್ನಡ' },
  { id: 'Malayalam', native: 'മലയാളം' },
];

export default function GirlOnboardingScreen() {
  const router = useRouter();
  const refreshProfile = useAuthStore((s) => s.refreshProfile);

  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    about: '',
    categories: [],
    languages: ['Hindi', 'English'],
    specialties: [],
    hourlyRate: 100,
  });

  // ─── Animations ───
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;

  const animateStep = (direction = 'forward') => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 120,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: direction === 'forward' ? -20 : 20,
        duration: 120,
        useNativeDriver: true,
      }),
    ]).start(() => {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
    });
  };

  // ─── Toggles ───
  const toggleCategory = (cat) => {
    setForm((prev) => ({
      ...prev,
      categories: prev.categories.includes(cat)
        ? prev.categories.filter((c) => c !== cat)
        : [...prev.categories, cat],
    }));
  };

  const toggleLanguage = (lang) => {
    setForm((prev) => ({
      ...prev,
      languages: prev.languages.includes(lang)
        ? prev.languages.filter((l) => l !== lang)
        : [...prev.languages, lang],
    }));
  };

  // ─── Navigation ───
  const handleNext = () => {
    if (step === 0 && !form.about.trim()) {
      Alert.alert('Required', 'Please write about yourself');
      return;
    }
    if (step === 0 && form.about.trim().length < 20) {
      Alert.alert('Too Short', 'Please write at least 20 characters');
      return;
    }
    if (step === 1 && form.categories.length === 0) {
      Alert.alert('Required', 'Please select at least one category');
      return;
    }
    if (step === 1 && form.languages.length === 0) {
      Alert.alert('Required', 'Please select at least one language');
      return;
    }
    if (step === 2 && (!form.hourlyRate || Number(form.hourlyRate) < 10)) {
      Alert.alert('Invalid Rate', 'Minimum hourly rate is ₹10');
      return;
    }
    if (step === 3) {
      handleSubmit();
      return;
    }
    animateStep('forward');
    setTimeout(() => setStep(step + 1), 100);
  };

  const handleBack = () => {
    if (step > 0) {
      animateStep('back');
      setTimeout(() => setStep(step - 1), 100);
    } else {
      router.back();
    }
  };

  // ─── Submit ───
  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const payload = {
        about: form.about.trim(),
        categories: form.categories,
        languages: form.languages,
        specialties: form.specialties,
        hourlyRate: parseFloat(form.hourlyRate) || 0,
      };

      await girlRequestService.submitRequest(payload);
      await refreshProfile();

      Alert.alert(
        'Request Submitted! ⏳',
        'Your request has been sent to admin. You will be notified once approved.',
        [
          {
            text: 'OK',
            onPress: () => router.replace('/(tabs)/profile'),
          },
        ]
      );
    } catch (error) {
      console.error('❌ Request error:', error.response?.data);
      Alert.alert(
        'Failed',
        error.response?.data?.message || 'Could not submit request'
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ─── Progress Bar ───
  const ProgressBar = () => (
    <View style={styles.progressWrapper}>
      {STEPS.map((s, i) => {
        const isActive = i === step;
        const isDone = i < step;
        return (
          <React.Fragment key={s.id}>
            <View style={styles.progressStep}>
              <View
                style={[
                  styles.progressCircle,
                  isDone && styles.progressCircleDone,
                  isActive && styles.progressCircleActive,
                ]}
              >
                {isDone ? (
                  <Ionicons name="checkmark" size={14} color="#FFFFFF" />
                ) : (
                  <Ionicons
                    name={s.icon}
                    size={16}
                    color={isActive ? '#FFFFFF' : colors.textLight}
                  />
                )}
              </View>
              <Text
                style={[
                  styles.progressLabel,
                  (isActive || isDone) && styles.progressLabelActive,
                ]}
              >
                {s.label}
              </Text>
            </View>
            {i < STEPS.length - 1 && (
              <View
                style={[
                  styles.progressLine,
                  isDone && styles.progressLineDone,
                ]}
              />
            )}
          </React.Fragment>
        );
      })}
    </View>
  );

  // ─── Step Renderer ───
  const renderStep = () => {
    // ═══ STEP 0: ABOUT ═══
    if (step === 0) {
      return (
        <View style={styles.stepContainer}>
          <View style={styles.stepHeader}>
            <Text style={styles.stepTitle}>Tell us about yourself</Text>
            <Text style={styles.stepSubtitle}>
              This will appear on your profile. Be genuine and friendly.
            </Text>
          </View>

          <View style={styles.aboutCard}>
            <Input
              label="About You"
              value={form.about}
              onChangeText={(v) => setForm({ ...form, about: v })}
              placeholder="I love chatting, movies, and making new friends..."
              multiline
              numberOfLines={6}
              maxLength={500}
            />
            <View style={styles.charCountRow}>
              <Text
                style={[
                  styles.charCountText,
                  form.about.length > 400 && styles.charCountWarning,
                ]}
              >
                {form.about.length}/500
              </Text>
            </View>
          </View>

          <View style={styles.tipCard}>
            <View style={styles.tipIconBox}>
              <Ionicons name="bulb" size={16} color={colors.warning} />
            </View>
            <Text style={styles.tipText}>
              Write something interesting & personal — users are 3x more likely
              to pick you.
            </Text>
          </View>
        </View>
      );
    }

    // ═══ STEP 1: CATEGORIES & LANGUAGES ═══
    if (step === 1) {
      return (
        <View style={styles.stepContainer}>
          <View style={styles.stepHeader}>
            <Text style={styles.stepTitle}>What do you offer?</Text>
            <Text style={styles.stepSubtitle}>
              Select the categories & languages you're comfortable with.
            </Text>
          </View>

          {/* Categories */}
          <View style={styles.sectionBlock}>
            <View style={styles.sectionLabelRow}>
              <Text style={styles.subLabel}>Categories</Text>
              <View style={styles.countBadge}>
                <Text style={styles.countBadgeText}>
                  {form.categories.length}
                </Text>
              </View>
            </View>
            <View style={styles.chipsWrapper}>
              {ALL_CATEGORIES.map((cat) => {
                const isActive = form.categories.includes(cat.id);
                return (
                  <TouchableOpacity
                    key={cat.id}
                    onPress={() => toggleCategory(cat.id)}
                    style={[
                      styles.categoryChip,
                      isActive && styles.categoryChipActive,
                    ]}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name={cat.icon}
                      size={14}
                      color={isActive ? '#FFFFFF' : colors.primary}
                    />
                    <Text
                      style={[
                        styles.categoryChipText,
                        isActive && styles.categoryChipTextActive,
                      ]}
                    >
                      {cat.id}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Languages */}
          <View style={styles.sectionBlock}>
            <View style={styles.sectionLabelRow}>
              <Text style={styles.subLabel}>Languages</Text>
              <View style={styles.countBadge}>
                <Text style={styles.countBadgeText}>
                  {form.languages.length}
                </Text>
              </View>
            </View>
            <View style={styles.chipsWrapper}>
              {ALL_LANGUAGES.map((lang) => {
                const isActive = form.languages.includes(lang.id);
                return (
                  <TouchableOpacity
                    key={lang.id}
                    onPress={() => toggleLanguage(lang.id)}
                    style={[
                      styles.languageChip,
                      isActive && styles.languageChipActive,
                    ]}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.languageChipText,
                        isActive && styles.languageChipTextActive,
                      ]}
                    >
                      {lang.native}
                    </Text>
                    {isActive && (
                      <Ionicons
                        name="checkmark-circle"
                        size={14}
                        color="#FFFFFF"
                      />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>
      );
    }

    // ═══ STEP 2: HOURLY RATE ═══
    if (step === 2) {
      return (
        <View style={styles.stepContainer}>
          <View style={styles.stepHeader}>
            <Text style={styles.stepTitle}>Set your rate</Text>
            <Text style={styles.stepSubtitle}>
              How much do you charge per hour?
            </Text>
          </View>

          {/* Rate Card */}
          <LinearGradient
            colors={colors.gradientMixed}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.rateDisplayCard}
          >
            <Text style={styles.rateDisplayLabel}>Your Hourly Rate</Text>
            <View style={styles.rateDisplayRow}>
              <Text style={styles.rateDisplayCurrency}>₹</Text>
              <Text style={styles.rateDisplayAmount}>
                {form.hourlyRate || '0'}
              </Text>
              <Text style={styles.rateDisplayUnit}>/hr</Text>
            </View>
            <View style={styles.rateEarningsRow}>
              <Ionicons name="cash" size={14} color="#FFFFFF" />
              <Text style={styles.rateEarningsText}>
                You earn {formatCurrency(
                  Math.floor((Number(form.hourlyRate) || 0) * 0.5)
                )} per hour
              </Text>
            </View>
          </LinearGradient>

          {/* Custom input */}
          <View style={styles.rateCard}>
            <Text style={styles.rateLabel}>Enter custom rate</Text>
            <View style={styles.rateValueWrapper}>
              <Text style={styles.rateCurrency}>₹</Text>
              <Input
                value={String(form.hourlyRate)}
                onChangeText={(v) =>
                  setForm({ ...form, hourlyRate: v.replace(/\D/g, '').slice(0, 4) })
                }
                keyboardType="numeric"
                containerStyle={styles.rateInput}
                style={styles.rateInputText}
                placeholder="100"
              />
              <Text style={styles.rateCurrencyLabel}>/ hour</Text>
            </View>
          </View>

          {/* Suggestions */}
          <View style={styles.rateSuggestions}>
            <Text style={styles.subLabel}>Quick select</Text>
            <View style={styles.suggestionRow}>
              {[50, 100, 200, 500].map((rate) => {
                const isActive = form.hourlyRate === String(rate);
                return (
                  <TouchableOpacity
                    key={rate}
                    onPress={() =>
                      setForm({ ...form, hourlyRate: String(rate) })
                    }
                    style={[
                      styles.suggestionChip,
                      isActive && styles.suggestionChipActive,
                    ]}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={[
                        styles.suggestionText,
                        isActive && styles.suggestionTextActive,
                      ]}
                    >
                      ₹{rate}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <View style={styles.tipCard}>
            <View style={styles.tipIconBox}>
              <Ionicons name="information-circle" size={16} color={colors.info} />
            </View>
            <Text style={styles.tipText}>
              You keep 50% of every call. Platform handles payments, security &
              payouts.
            </Text>
          </View>
        </View>
      );
    }

    // ═══ STEP 3: REVIEW ═══
    if (step === 3) {
      return (
        <View style={styles.stepContainer}>
          <View style={styles.stepHeader}>
            <Text style={styles.stepTitle}>Review & Submit</Text>
            <Text style={styles.stepSubtitle}>
              Admin will review your request within 24 hours.
            </Text>
          </View>

          {/* About Preview */}
          <View style={styles.reviewCard}>
            <View style={styles.reviewHeader}>
              <Ionicons
                name="person-circle-outline"
                size={18}
                color={colors.primary}
              />
              <Text style={styles.reviewTitle}>About You</Text>
            </View>
            <Text style={styles.reviewAboutText} numberOfLines={4}>
              {form.about}
            </Text>
          </View>

          {/* Categories Preview */}
          <View style={styles.reviewCard}>
            <View style={styles.reviewHeader}>
              <Ionicons
                name="sparkles-outline"
                size={18}
                color={colors.primary}
              />
              <Text style={styles.reviewTitle}>
                Categories ({form.categories.length})
              </Text>
            </View>
            <View style={styles.reviewChipsRow}>
              {form.categories.map((cat) => (
                <View key={cat} style={styles.reviewChip}>
                  <Text style={styles.reviewChipText}>{cat}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Languages Preview */}
          <View style={styles.reviewCard}>
            <View style={styles.reviewHeader}>
              <Ionicons
                name="language-outline"
                size={18}
                color={colors.primary}
              />
              <Text style={styles.reviewTitle}>
                Languages ({form.languages.length})
              </Text>
            </View>
            <View style={styles.reviewChipsRow}>
              {form.languages.map((lang) => (
                <View
                  key={lang}
                  style={[styles.reviewChip, styles.reviewChipSecondary]}
                >
                  <Text
                    style={[
                      styles.reviewChipText,
                      styles.reviewChipTextSecondary,
                    ]}
                  >
                    {lang}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* Rate Preview */}
          <LinearGradient
            colors={colors.gradientMixed}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.reviewRateCard}
          >
            <View>
              <Text style={styles.reviewRateLabel}>Hourly Rate</Text>
              <Text style={styles.reviewRateValue}>
                {formatCurrency(form.hourlyRate)}
              </Text>
            </View>
            <View style={styles.reviewRateEarnings}>
              <Text style={styles.reviewRateEarningsLabel}>You earn</Text>
              <Text style={styles.reviewRateEarningsValue}>
                {formatCurrency(
                  Math.floor((Number(form.hourlyRate) || 0) * 0.5)
                )}
              </Text>
            </View>
          </LinearGradient>

          <View style={styles.tipCard}>
            <View style={styles.tipIconBox}>
              <Ionicons name="time" size={16} color={colors.warning} />
            </View>
            <Text style={styles.tipText}>
              Approval usually takes less than 24 hours. You can keep using the
              app as a user until then.
            </Text>
          </View>
        </View>
      );
    }
  };

  return (
    <View style={styles.container}>
      <AppHeader
        title="Become a Girl"
        subtitle={`Step ${step + 1} of ${STEPS.length}`}
        showBack
        onBackPress={handleBack}
        rightIcon="close"
        onRightPress={() => router.back()}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ProgressBar />

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <Animated.View
            style={{
              opacity: fadeAnim,
              transform: [{ translateX: slideAnim }],
            }}
          >
            {renderStep()}
          </Animated.View>
        </ScrollView>

        <View style={styles.bottomBar}>
          <TouchableOpacity
            onPress={handleNext}
            disabled={submitting}
            activeOpacity={0.9}
            style={styles.nextBtn}
          >
            <LinearGradient
              colors={colors.gradientPrimary}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[
                styles.nextBtnGradient,
                submitting && styles.nextBtnDisabled,
              ]}
            >
              <Text style={styles.nextBtnText}>
                {submitting
                  ? 'Submitting...'
                  : step === STEPS.length - 1
                  ? 'Submit Request'
                  : 'Continue'}
              </Text>
              {!submitting && (
                <Ionicons
                  name={
                    step === STEPS.length - 1 ? 'checkmark' : 'arrow-forward'
                  }
                  size={20}
                  color="#FFFFFF"
                />
              )}
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

// ═══════════════════════════════════════════
// STYLES
// ═══════════════════════════════════════════
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },

  // ═══ PROGRESS BAR ═══
  progressWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: colors.background,
  },
  progressStep: { alignItems: 'center', gap: 6 },
  progressCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.backgroundSecondary,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressCircleActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  progressCircleDone: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  progressLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textLight,
    letterSpacing: 0.2,
  },
  progressLabelActive: { color: colors.text },
  progressLine: {
    flex: 1,
    height: 2,
    backgroundColor: colors.border,
    marginHorizontal: 4,
    marginBottom: 16,
  },
  progressLineDone: { backgroundColor: colors.success },

  // ═══ SCROLL ═══
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    paddingTop: 8,
  },

  // ═══ STEP ═══
  stepContainer: { gap: 18 },
  stepHeader: { gap: 6, marginBottom: 4 },
  stepTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: colors.text,
    letterSpacing: -0.5,
  },
  stepSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
    fontWeight: '500',
  },

  // ═══ ABOUT ═══
  aboutCard: {
    backgroundColor: colors.card,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  charCountRow: { alignItems: 'flex-end', marginTop: -8 },
  charCountText: {
    fontSize: 11,
    color: colors.textLight,
    fontWeight: '600',
  },
  charCountWarning: { color: colors.warning },

  // ═══ TIP CARD ═══
  tipCard: {
    flexDirection: 'row',
    gap: 10,
    padding: 14,
    backgroundColor: colors.warningBg,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.warning + '25',
  },
  tipIconBox: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipText: {
    flex: 1,
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 18,
    fontWeight: '500',
  },

  // ═══ SECTION BLOCK ═══
  sectionBlock: { gap: 10 },
  sectionLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  subLabel: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.2,
  },
  countBadge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.primaryBg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  countBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.primary,
  },

  // ═══ CATEGORY CHIPS ═══
  chipsWrapper: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: colors.card,
    borderWidth: 1.5,
    borderColor: colors.borderLight,
  },
  categoryChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  categoryChipText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.text,
  },
  categoryChipTextActive: { color: '#FFFFFF' },

  // ═══ LANGUAGE CHIPS ═══
  languageChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: colors.backgroundSecondary,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  languageChipActive: {
    backgroundColor: colors.secondary,
    borderColor: colors.secondary,
  },
  languageChipText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.text,
  },
  languageChipTextActive: { color: '#FFFFFF' },

  // ═══ RATE DISPLAY CARD ═══
  rateDisplayCard: {
    padding: 24,
    borderRadius: 22,
    alignItems: 'center',
    gap: 10,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 8,
  },
  rateDisplayLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.85)',
    letterSpacing: 0.3,
  },
  rateDisplayRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  rateDisplayCurrency: {
    fontSize: 26,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  rateDisplayAmount: {
    fontSize: 48,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -2,
  },
  rateDisplayUnit: {
    fontSize: 18,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.85)',
  },
  rateEarningsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 999,
    marginTop: 4,
  },
  rateEarningsText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  // ═══ RATE INPUT ═══
  rateCard: {
    padding: 18,
    backgroundColor: colors.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.borderLight,
    alignItems: 'center',
    gap: 12,
  },
  rateLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
    letterSpacing: 0.3,
  },
  rateValueWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  rateCurrency: {
    fontSize: 28,
    fontWeight: '900',
    color: colors.primary,
  },
  rateInput: { width: 120, marginBottom: 0 },
  rateInputText: {
    fontSize: 28,
    fontWeight: '900',
    color: colors.primary,
    textAlign: 'center',
  },
  rateCurrencyLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
  },

  // ═══ SUGGESTIONS ═══
  rateSuggestions: { gap: 10 },
  suggestionRow: { flexDirection: 'row', gap: 8 },
  suggestionChip: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: colors.card,
    borderWidth: 1.5,
    borderColor: colors.borderLight,
    alignItems: 'center',
  },
  suggestionChipActive: {
    backgroundColor: colors.primaryBg,
    borderColor: colors.primary,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },
  suggestionText: {
    fontSize: 14,
    fontWeight: '800',
    color: colors.textSecondary,
  },
  suggestionTextActive: { color: colors.primary },

  // ═══ REVIEW CARDS ═══
  reviewCard: {
    padding: 16,
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.borderLight,
    gap: 10,
  },
  reviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  reviewTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.text,
    letterSpacing: -0.2,
  },
  reviewAboutText: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 19,
    fontWeight: '500',
  },
  reviewChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  reviewChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: colors.primaryBg,
    borderRadius: 999,
  },
  reviewChipText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: colors.primary,
  },
  reviewChipSecondary: { backgroundColor: colors.secondaryBg },
  reviewChipTextSecondary: { color: colors.secondary },

  // ═══ REVIEW RATE CARD ═══
  reviewRateCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderRadius: 18,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  reviewRateLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.85)',
    letterSpacing: 0.3,
  },
  reviewRateValue: {
    fontSize: 26,
    fontWeight: '900',
    color: '#FFFFFF',
    marginTop: 4,
    letterSpacing: -0.5,
  },
  reviewRateEarnings: {
    alignItems: 'flex-end',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
  },
  reviewRateEarningsLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.8)',
    letterSpacing: 0.3,
  },
  reviewRateEarningsValue: {
    fontSize: 16,
    fontWeight: '900',
    color: '#FFFFFF',
    marginTop: 2,
  },

  // ═══ BOTTOM BAR ═══
  bottomBar: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: Platform.OS === 'ios' ? 28 : 20,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 8,
  },
  nextBtn: { borderRadius: 16, overflow: 'hidden' },
  nextBtnGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 6,
  },
  nextBtnDisabled: { opacity: 0.6 },
  nextBtnText: {
    fontSize: 16,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
});