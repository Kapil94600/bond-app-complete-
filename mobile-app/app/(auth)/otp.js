// ============================================
// OTP Screen — Firebase Phone Auth (Modular API)
// ============================================

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ImageBackground,
  Dimensions,
  Animated,
  Easing,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';

import useAuthStore from '../../src/store/authStore';
import colors from '../../src/utils/colors';
import { formatPhone } from '../../src/utils/format';
import { getConfirmation } from '../../src/utils/firebaseOtp';
import { sendFirebaseOTP, verifyFirebaseOTP } from '../../src/lib/firebase';

const OTP_LENGTH = 6;
const { height: SCREEN_H } = Dimensions.get('window');

const BRAND_GRADIENT = ['#FB3B6C', '#C026D3', '#8B5CF6'];

export default function OTPScreen() {
  const router = useRouter();
  const { phone } = useLocalSearchParams();
  const { firebaseLogin, isLoading } = useAuthStore();

  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [resendTimer, setResendTimer] = useState(60);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  const inputRefs = useRef([]);
  const confirmationRef = useRef(null);

  // Animations
  const fadeIn = useRef(new Animated.Value(0)).current;
  const slideUp = useRef(new Animated.Value(24)).current;
  const shakeX = useRef(new Animated.Value(0)).current;
  const btnScale = useRef(new Animated.Value(1)).current;
  const digitScales = useRef(otp.map(() => new Animated.Value(1))).current;

  // Card entrance
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeIn, {
        toValue: 1,
        duration: 550,
        delay: 100,
        useNativeDriver: true,
      }),
      Animated.timing(slideUp, {
        toValue: 0,
        duration: 550,
        delay: 100,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // ✅ Load confirmation object from global store
  useEffect(() => {
    const conf = getConfirmation();
    if (conf) {
      confirmationRef.current = conf;
      console.log('✅ Confirmation object loaded');
    } else {
      console.log('❌ No confirmation object found');
      Alert.alert(
        'Session Expired',
        'Please request OTP again from login screen.',
        [{ text: 'OK', onPress: () => router.replace('/(auth)/login') }]
      );
    }
  }, []);

  // Resend timer
  useEffect(() => {
    if (resendTimer <= 0) return;
    const t = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
    return () => clearTimeout(t);
  }, [resendTimer]);

  // Auto-verify when all digits filled
  useEffect(() => {
    if (otp.every((digit) => digit !== '')) {
      const code = otp.join('');
      setTimeout(() => handleVerify(code), 200);
    }
  }, [otp]);

  const popDigit = (index) => {
    Animated.sequence([
      Animated.spring(digitScales[index], {
        toValue: 1.12,
        useNativeDriver: true,
        speed: 60,
      }),
      Animated.spring(digitScales[index], {
        toValue: 1,
        useNativeDriver: true,
        speed: 30,
      }),
    ]).start();
  };

  const shakeError = () => {
    shakeX.setValue(0);
    Animated.sequence([
      Animated.timing(shakeX, {
        toValue: 8,
        duration: 45,
        useNativeDriver: true,
      }),
      Animated.timing(shakeX, {
        toValue: -8,
        duration: 45,
        useNativeDriver: true,
      }),
      Animated.timing(shakeX, {
        toValue: 6,
        duration: 45,
        useNativeDriver: true,
      }),
      Animated.timing(shakeX, {
        toValue: -6,
        duration: 45,
        useNativeDriver: true,
      }),
      Animated.timing(shakeX, {
        toValue: 0,
        duration: 45,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleChange = (value, index) => {
    const cleaned = value.replace(/\D/g, '').slice(-1);
    const newOtp = [...otp];
    newOtp[index] = cleaned;
    setOtp(newOtp);
    if (error) setError('');

    if (cleaned) {
      popDigit(index);
      if (index < OTP_LENGTH - 1) {
        inputRefs.current[index + 1]?.focus();
      }
    }
  };

  const handleKeyPress = (e, index) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  // ============================================
  // ✅ Verify OTP via Firebase Modular API
  // ============================================
  const handleVerify = async (otpString) => {
    if (otpString.length !== OTP_LENGTH) return;

    setError('');
    setIsVerifying(true);

    try {
      if (!confirmationRef.current) {
        Alert.alert('Error', 'Session expired. Please request OTP again.', [
          { text: 'OK', onPress: () => router.replace('/(auth)/login') },
        ]);
        setIsVerifying(false);
        return;
      }

      // ✅ Modular API call
      const { idToken } = await verifyFirebaseOTP(
        confirmationRef.current,
        otpString
      );

      console.log('✅ Firebase OTP verified, sending to backend...');

      // ✅ Send ID token to backend
      const result = await firebaseLogin(idToken);

      if (result.success) {
        setIsSuccess(true);
        setTimeout(() => {
          router.replace('/(tabs)/home');
        }, 800);
      } else {
        setError(result.message || 'Login failed');
        shakeError();
        setOtp(['', '', '', '', '', '']);
        inputRefs.current[0]?.focus();
        setIsVerifying(false);
      }
    } catch (err) {
      console.error('❌ OTP verification error:', err);

      let message = 'Invalid OTP. Please try again.';
      if (err.code === 'auth/invalid-verification-code') {
        message = 'Invalid OTP code';
      } else if (err.code === 'auth/code-expired') {
        message = 'OTP expired. Please request a new one.';
      }

      setError(message);
      shakeError();
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    setError('');

    try {
      // ✅ Modular API call
      const confirmation = await sendFirebaseOTP(phone);

      confirmationRef.current = confirmation;
      setConfirmation(confirmation);

      setResendTimer(60);
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();

      Alert.alert('OTP Sent', `New OTP sent to +91 ${phone}`);
    } catch (err) {
      console.error('Resend error:', err);
      setError('Failed to resend OTP. Try again.');
    }
  };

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

  const filledCount = otp.filter((d) => d).length;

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
          <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
            <TouchableOpacity
              onPress={() => router.back()}
              style={styles.backBtn}
              activeOpacity={0.7}
            >
              <Ionicons name="arrow-back" size={20} color="#fff" />
            </TouchableOpacity>

            <View style={styles.topSpacer} />

            <View style={styles.formSection}>
              <Animated.View
                style={[
                  styles.formCard,
                  {
                    opacity: fadeIn,
                    transform: [
                      { translateY: slideUp },
                      { translateX: shakeX },
                    ],
                  },
                ]}
              >
                {isSuccess ? (
                  <View style={styles.successBlock}>
                    <View style={styles.successIcon}>
                      <Ionicons
                        name="checkmark-circle"
                        size={64}
                        color="#10B981"
                      />
                    </View>
                    <Text style={styles.successTitle}>Verified!</Text>
                    <Text style={styles.successSubtitle}>Redirecting...</Text>
                  </View>
                ) : (
                  <>
                    <View style={styles.headingBlock}>
                      <Text style={styles.headingText}>Verify OTP</Text>
                      <Text style={styles.subHeadingText}>
                        Sent to{' '}
                        <Text style={styles.phoneBold}>
                          +91 {formatPhone(phone)}
                        </Text>
                      </Text>
                    </View>

                    <View style={styles.labelRow}>
                      <Ionicons
                        name="keypad"
                        size={13}
                        color={colors.primaryLight}
                      />
                      <Text style={styles.label}>ENTER 6-DIGIT CODE</Text>
                    </View>

                    <View style={styles.otpRow}>
                      {otp.map((digit, index) => (
                        <Animated.View
                          key={index}
                          style={{
                            flex: 1,
                            transform: [{ scale: digitScales[index] }],
                          }}
                        >
                          <TextInput
                            ref={(ref) => (inputRefs.current[index] = ref)}
                            value={digit}
                            onChangeText={(value) => handleChange(value, index)}
                            onKeyPress={(e) => handleKeyPress(e, index)}
                            keyboardType="number-pad"
                            maxLength={1}
                            style={[
                              styles.otpInput,
                              digit && styles.otpInputFilled,
                              error && styles.otpInputError,
                            ]}
                            selectionColor={colors.primary}
                            autoFocus={index === 0}
                            selectTextOnFocus
                            editable={!isVerifying}
                          />
                        </Animated.View>
                      ))}
                    </View>

                    {error ? (
                      <View style={styles.errorRow}>
                        <Ionicons
                          name="alert-circle"
                          size={13}
                          color="#FF6B6B"
                        />
                        <Text style={styles.errorText}>{error}</Text>
                      </View>
                    ) : null}

                    <Animated.View style={{ transform: [{ scale: btnScale }] }}>
                      <TouchableOpacity
                        onPress={() => handleVerify(otp.join(''))}
                        onPressIn={pressIn}
                        onPressOut={pressOut}
                        disabled={filledCount !== OTP_LENGTH || isVerifying}
                        activeOpacity={0.9}
                        style={styles.btnWrapper}
                      >
                        <LinearGradient
                          colors={BRAND_GRADIENT}
                          start={{ x: 0, y: 0 }}
                          end={{ x: 1, y: 1 }}
                          style={[
                            styles.btn,
                            (filledCount !== OTP_LENGTH || isVerifying) &&
                              styles.btnDisabled,
                          ]}
                        >
                          <Text style={styles.btnText}>
                            {isVerifying ? 'Verifying…' : 'Verify & Continue'}
                          </Text>
                          {!isVerifying && (
                            <Ionicons name="checkmark" size={18} color="#fff" />
                          )}
                        </LinearGradient>
                      </TouchableOpacity>
                    </Animated.View>

                    <View style={styles.resendRow}>
                      {resendTimer > 0 ? (
                        <Text style={styles.resendTimer}>
                          Resend in{' '}
                          <Text style={styles.resendTimerBold}>
                            {resendTimer}s
                          </Text>
                        </Text>
                      ) : (
                        <TouchableOpacity
                          onPress={handleResend}
                          activeOpacity={0.7}
                        >
                          <Text style={styles.resendLink}>Resend OTP</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  </>
                )}
              </Animated.View>

              <View style={styles.bottomSection}>
                <Ionicons
                  name="shield-checkmark"
                  size={11}
                  color="rgba(255,255,255,0.5)"
                />
                <Text style={styles.securityText}>Secure OTP verification</Text>
              </View>
            </View>
          </SafeAreaView>
        </KeyboardAvoidingView>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1E1B4B' },
  bgImage: { flex: 1, width: '100%', height: '100%' },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(10, 5, 30, 0.2)',
  },
  flex: { flex: 1 },
  safeArea: { flex: 1, paddingHorizontal: 22 },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    marginTop: 6,
  },
  topSpacer: { height: SCREEN_H * 0.28 },
  formSection: { flex: 1, justifyContent: 'flex-end', paddingBottom: 20 },
  formCard: { gap: 14, marginBottom: 230 },
  headingBlock: { alignItems: 'center', marginBottom: -2 },
  headingText: {
    fontSize: 28,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.3,
    marginBottom: 15,
  },
  subHeadingText: {
    fontSize: 12.5,
    color: 'rgba(255,255,255,0.65)',
    fontWeight: '500',
  },
  phoneBold: { color: colors.primaryLight, fontWeight: '800' },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
    justifyContent: 'center',
  },
  label: {
    fontSize: 11,
    fontWeight: '800',
    color: 'rgba(255,255,255,0.85)',
    letterSpacing: 1,
  },
  otpRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
  },
  otpInput: {
    height: 54,
    borderRadius: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    textAlign: 'center',
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  otpInputFilled: {
    borderColor: colors.primary,
    backgroundColor: 'rgba(225, 29, 72, 0.2)',
  },
  otpInputError: {
    borderColor: '#FF6B6B',
    backgroundColor: 'rgba(255, 107, 107, 0.15)',
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    marginTop: -4,
  },
  errorText: { fontSize: 12, color: '#FF6B6B', fontWeight: '600' },
  btnWrapper: {
    borderRadius: 14,
    overflow: 'hidden',
    marginTop: 4,
    shadowColor: '#E11D48',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  },
  btn: {
    height: 58,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  btnDisabled: { opacity: 0.5 },
  btnText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  resendRow: { alignItems: 'center', marginTop: 2 },
  resendTimer: {
    fontSize: 12.5,
    color: 'rgba(255,255,255,0.55)',
    fontWeight: '500',
  },
  resendTimerBold: { color: '#FFFFFF', fontWeight: '800' },
  resendLink: {
    fontSize: 13,
    color: colors.primaryLight,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  bottomSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    marginTop: 16,
  },
  securityText: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.5)',
    fontWeight: '500',
  },
  successBlock: {
    alignItems: 'center',
    paddingVertical: 40,
    gap: 12,
  },
  successIcon: { marginBottom: 8 },
  successTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: '#FFFFFF',
    letterSpacing: -0.3,
  },
  successSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
    fontWeight: '500',
  },
});