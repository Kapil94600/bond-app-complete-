// ============================================
// Index — Bond Loading Screen
// ============================================

import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';

import useAuthStore from '../src/store/authStore';
import { STORAGE_KEYS } from '../src/utils/constants';
import colors from '../src/utils/colors';

export default function Index() {
  const router = useRouter();
  const { isAuthenticated, isInitialized } = useAuthStore();

  useEffect(() => {
    if (!isInitialized) return;

    const checkAndRedirect = async () => {
      try {
        const hasOnboarded = await AsyncStorage.getItem(STORAGE_KEYS.ONBOARDING);

        if (!hasOnboarded) {
          router.replace('/welcome');
          return;
        }

        if (isAuthenticated) {
          router.replace('/(tabs)/home');
        } else {
          router.replace('/(auth)/login');
        }
      } catch (error) {
        console.error('Redirect error:', error);
        router.replace('/(auth)/login');
      }
    };

    checkAndRedirect();
  }, [isInitialized, isAuthenticated]);

  return (
    <LinearGradient
      colors={colors.gradientHeader}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      {/* ✅ Bond Logo */}
      <Image
        source={require('../assets/Logo.png')}
        style={styles.logo}
        resizeMode="contain"
      />

      {/* App Name */}
      <Text style={styles.title}>Bond</Text>
      <Text style={styles.subtitle}>Where vibes meet</Text>

      {/* Loader */}
      <ActivityIndicator
        size="small"
        color="rgba(255,255,255,0.8)"
        style={styles.loader}
      />
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 220,
    height: 220,
  },
  title: {
    fontSize: 48,
    fontWeight: '900',
    color: colors.textWhite,
    letterSpacing: -1,
    marginTop: 12,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.85)',
    marginTop: 4,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  loader: {
    marginTop: 40,
  },
});