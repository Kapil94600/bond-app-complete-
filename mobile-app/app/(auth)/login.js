// ============================================
// BOND — Login Screen v2 (Firebase Phone Auth — Modular API)
// ============================================

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  TextInput,
  ImageBackground,
  Dimensions,
  ScrollView,
  Animated,
  Easing,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';

import useAuthStore from '../../src/store/authStore';
import colors from '../../src/utils/colors';
import { validatePhone } from '../../src/utils/validation';
import { setConfirmation } from '../../src/utils/firebaseOtp';
import { sendFirebaseOTP } from '../../src/lib/firebase';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

// ─── Brand palette ───
const BRAND = {
  rose: '#FB3B6C',
  pink: '#E11D48',
  magenta: '#C026D3',
  violet: '#8B5CF6',
  bgTop: '#160B33',
  bgBottom: '#0A0620',
};

export default function LoginScreen() {
  const router = useRouter();

  const [isSending, setIsSending] = useState(false);
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [focused, setFocused] = useState(false);

  // ── Animations ──
  const btnScale = useRef(new Animated.Value(1)).current;
  const fadeIn = useRef(new Animated.Value(0)).current;
  const slideUp = useRef(new Animated.Value(24)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeIn, {
        toValue: 1,
        duration: 600,
        delay: 150,
        useNativeDriver: true,
      }),
      Animated.timing(slideUp, {
        toValue: 0,
        duration: 600,
        delay: 150,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const pressIn = () =>
    Animated.spring(btnScale, {
      toValue: 0.96,
      useNativeDriver: true,
      speed: 40,
    }).start();
  const pressOut = () =>
    Animated.spring(btnScale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 40,
    }).start();

  // ============================================
  // ✅ Send OTP via Firebase Modular API
  // ============================================
  const handleSendOTP = async () => {
    // ✅ Guard — prevent double-tap
    if (isSending) return;

    setError('');

    const validationError = validatePhone(phone);
    if (validationError) {
      setError(validationError);
      return;
    }

    const cleanedPhone = phone.replace(/\D/g, '');

    setIsSending(true);

    try {
      console.log('📱 Sending Firebase OTP to +91' + cleanedPhone);

      // ✅ Modular API call
      const confirmation = await sendFirebaseOTP(cleanedPhone);

      console.log('✅ Firebase confirmation received');

      // ✅ Store confirmation object globally
      setConfirmation(confirmation);

      // ✅ Navigate to OTP screen
      router.push({
        pathname: '/(auth)/otp',
        params: { phone: cleanedPhone },
      });
    } catch (err) {
      console.error('❌ Firebase OTP error:', err);

      let message = 'Failed to send OTP. Try again.';

      if (err.code === 'auth/invalid-phone-number') {
        message = 'Invalid phone number';
      } else if (err.code === 'auth/too-many-requests') {
        message = 'Too many attempts. Try again later.';
      } else if (err.code === 'auth/quota-exceeded') {
        message = 'SMS quota exceeded. Try again tomorrow.';
      } else if (err.code === 'auth/missing-phone-number') {
        message = 'Phone number is required';
      } else if (err.message) {
        // ✅ Actual Firebase error message (Web pe graceful error)
        message = err.message;
      }

      setError(message);
    } finally {
      setIsSending(false);
    }
  };

  const handlePhoneChange = (text) => {
    const cleaned = text.replace(/\D/g, '').slice(0, 10);
    setPhone(cleaned);
    if (error) setError('');
  };

  const isDisabled = phone.length < 10 || isSending;

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <ImageBackground
        source={require('../../assets/image.webp')}
        style={styles.bgImage}
        resizeMode="cover"
      >
        <View style={styles.overlay} />

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.flex}
        >
          <SafeAreaView style={styles.safeArea} edges={['top']}>
            <TouchableOpacity style={styles.settingsBtn} activeOpacity={0.7}>
              <Ionicons name="settings-outline" size={20} color="#fff" />
            </TouchableOpacity>

            <ScrollView
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              bounces={false}
            >
              <View style={styles.topSpacer} />

              {/* ═══ BRAND NAME ═══ */}
              <View style={styles.brandSection}>
                <Text style={[styles.brandLetter, { color: BRAND.pink }]}>B</Text>
                <Text style={[styles.brandLetter, { color: BRAND.pink }]}>O</Text>
                <Text style={[styles.brandLetter, { color: BRAND.magenta }]}>N</Text>
                <Text style={[styles.brandLetter, { color: BRAND.violet }]}>D</Text>
              </View>

              <Text style={styles.tagline}>WHERE VIBES MEET ✨</Text>

              {/* ═══ FORM CARD ═══ */}
              <Animated.View
                style={[
                  styles.formCard,
                  { opacity: fadeIn, transform: [{ translateY: slideUp }] },
                ]}
              >
                <Text style={styles.label}>PHONE NUMBER</Text>

                <View
                  style={[styles.inputCard, focused && styles.inputCardFocused]}
                >
                  <View style={styles.countryBox}>
                    <Text style={styles.flag}>🇮🇳</Text>
                    <Text style={styles.countryCode}>+91</Text>
                    <Ionicons
                      name="chevron-down"
                      size={14}
                      color="rgba(255,255,255,0.7)"
                    />
                  </View>

                  <View style={styles.inputDivider} />

                  <Ionicons
                    name="call-outline"
                    size={16}
                    color="rgba(255,255,255,0.45)"
                    style={{ marginRight: 4 }}
                  />

                  <TextInput
                    value={phone}
                    onChangeText={handlePhoneChange}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    placeholder="Enter your number"
                    placeholderTextColor="rgba(255,255,255,0.4)"
                    keyboardType="phone-pad"
                    maxLength={10}
                    style={styles.phoneInput}
                    selectionColor={BRAND.pink}
                    editable={!isSending}
                  />

                  {phone.length === 10 && (
                    <Ionicons
                      name="checkmark-circle"
                      size={18}
                      color="#34D399"
                    />
                  )}
                </View>

                {error ? (
                  <View style={styles.errorRow}>
                    <Ionicons name="alert-circle" size={13} color="#FF6B6B" />
                    <Text style={styles.errorText}>{error}</Text>
                  </View>
                ) : null}

                {/* ═══ CTA BUTTON ═══ */}
                <Animated.View style={{ transform: [{ scale: btnScale }] }}>
                  <TouchableOpacity
                    onPress={handleSendOTP}
                    onPressIn={pressIn}
                    onPressOut={pressOut}
                    disabled={isDisabled}
                    activeOpacity={0.9}
                    style={styles.btnWrapper}
                  >
                    <LinearGradient
                      colors={[BRAND.rose, BRAND.magenta, BRAND.violet]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={[styles.btn, isDisabled && styles.btnDisabled]}
                    >
                      <Text style={styles.btnText}>
                        {isSending ? 'Sending OTP…' : 'Continue'}
                      </Text>
                      {!isSending && (
                        <Ionicons name="arrow-forward" size={18} color="#fff" />
                      )}
                    </LinearGradient>
                  </TouchableOpacity>
                </Animated.View>

                {/* ═══ Trust note ═══ */}
                <View style={styles.trustRow}>
                  <Ionicons
                    name="shield-checkmark"
                    size={13}
                    color="rgba(255,255,255,0.55)"
                  />
                  <Text style={styles.trustText}>
                    Your number is kept private & never shared
                  </Text>
                </View>

                {/* ═══ Divider ═══ */}
                <View style={styles.dividerRow}>
                  <View style={styles.dividerLine} />
                  <Text style={styles.dividerText}>OR CONTINUE WITH</Text>
                  <View style={styles.dividerLine} />
                </View>

                {/* ═══ Social buttons ═══ */}
                <View style={styles.socialRow}>
                  <SocialButton
                    icon={<FontAwesome5 name="google" size={20} color="#fff" />}
                  />
                  <SocialButton
                    icon={<FontAwesome5 name="apple" size={22} color="#fff" />}
                  />
                  <SocialButton
                    icon={
                      <FontAwesome5 name="facebook-f" size={20} color="#fff" />
                    }
                  />
                </View>

                {/* ═══ Terms ═══ */}
                <Text style={styles.terms}>
                  By continuing, you agree to our{' '}
                  <Text
                    style={styles.termsLink}
                    onPress={() => router.push('/privacy')}
                  >
                    Privacy Policy
                  </Text>
                  {' '}and{' '}
                  <Text
                    style={styles.termsLink}
                    onPress={() => router.push('/terms')}
                  >
                    Terms
                  </Text>
                </Text>
              </Animated.View>
            </ScrollView>
          </SafeAreaView>
        </KeyboardAvoidingView>
      </ImageBackground>
    </View>
  );
}

// ─── Social Button ───
function SocialButton({ icon, onPress }) {
  const scale = useRef(new Animated.Value(1)).current;
  const pressIn = () =>
    Animated.spring(scale, {
      toValue: 0.9,
      useNativeDriver: true,
      speed: 50,
    }).start();
  const pressOut = () =>
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 50,
    }).start();

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <TouchableOpacity
        style={styles.socialBtn}
        activeOpacity={0.75}
        onPress={onPress}
        onPressIn={pressIn}
        onPressOut={pressOut}
      >
        {icon}
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BRAND.bgBottom },
  flex: { flex: 1 },
  safeArea: { flex: 1 },

  bgImage: { flex: 1, width: '100%', height: '100%' },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(10, 5, 30, 0.25)',
  },

  settingsBtn: {
    position: 'absolute',
    top: 16,
    left: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },

  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: SCREEN_H * 0.1,
    paddingBottom: 32,
  },

  brandSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 148,
  },
  brandLetter: {
    fontSize: 46,
    fontWeight: '900',
    letterSpacing: -0.5,
    textShadowColor: 'rgba(225,29,72,0.6)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 18,
  },

  tagline: {
    fontSize: 12,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.75)',
    textAlign: 'center',
    letterSpacing: 2,
    marginTop: 4,
    marginBottom: 30,
  },

  formCard: { gap: 14 },
  label: {
    fontSize: 10.5,
    fontWeight: '800',
    color: 'rgba(255,255,255,0.75)',
    letterSpacing: 1.5,
    marginBottom: -4,
  },

  inputCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.35)',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.15)',
    height: 60,
    paddingHorizontal: 8,
  },
  inputCardFocused: {
    borderColor: BRAND.pink,
    backgroundColor: 'rgba(225,29,72,0.08)',
  },
  countryBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
  },
  flag: { fontSize: 18 },
  countryCode: { fontSize: 15, fontWeight: '800', color: '#fff' },
  inputDivider: {
    width: 1,
    height: 22,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginHorizontal: 6,
  },
  phoneInput: {
    flex: 1,
    fontSize: 15.5,
    fontWeight: '600',
    color: '#fff',
    letterSpacing: 0.8,
    height: '100%',
  },

  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: -6,
    paddingHorizontal: 2,
  },
  errorText: { fontSize: 12, color: '#FF6B6B', fontWeight: '600' },

  btnWrapper: {
    borderRadius: 14,
    overflow: 'hidden',
    marginTop: 5,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  },
  btn: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  btnDisabled: { opacity: 0.5 },
  btnText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: 0.5,
  },

  trustRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    marginTop: 8,
  },
  trustText: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.55)',
    fontWeight: '500',
  },

  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 6,
    marginBottom: 2,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  dividerText: {
    fontSize: 10,
    fontWeight: '800',
    color: 'rgba(255,255,255,0.55)',
    letterSpacing: 1.2,
  },

  socialRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
    marginVertical: 4,
  },
  socialBtn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },

  terms: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.55)',
    textAlign: 'center',
    lineHeight: 16,
    fontWeight: '500',
    marginTop: 8,
  },
  termsLink: { color: colors.primaryLight, fontWeight: '800' },
});