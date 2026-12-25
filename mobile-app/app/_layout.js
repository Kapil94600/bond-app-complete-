// ============================================
// Root Layout — Bond (with Auth Guard)
// ============================================

import React, { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StyleSheet, View } from 'react-native';

import useAuthStore from '../src/store/authStore';
import useUIStore from '../src/store/uiStore';
import { SocketProvider } from '../src/context/SocketContext';
import colors from '../src/utils/colors';

export default function RootLayout() {
  const loadSession = useAuthStore((s) => s.loadSession);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isInitialized = useAuthStore((s) => s.isInitialized);
  const initUI = useUIStore((s) => s.init);

  const router = useRouter();
  const segments = useSegments();

  // ✅ Load session once
  useEffect(() => {
    loadSession();
    if (initUI) initUI();
  }, [loadSession, initUI]);

  // ✅ Auth guard — redirect based on auth state
  useEffect(() => {
    if (!isInitialized) return;

    const inAuthGroup = segments[0] === '(auth)';
    const inTabsGroup = segments[0] === '(tabs)';

    if (!isAuthenticated && inTabsGroup) {
      // Not logged in, trying to access tabs → redirect to login
      router.replace('/(auth)/login');
    } else if (isAuthenticated && inAuthGroup) {
      // Logged in, in auth screens → redirect to home
      router.replace('/(tabs)/home');
    }
  }, [isAuthenticated, isInitialized, segments, router]);

  return (
    <GestureHandlerRootView style={styles.flex}>
      <SafeAreaProvider>
        <SocketProvider>
          <StatusBar style="light" backgroundColor="#1E1B4B" />

          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: colors.background },
              animation: 'slide_from_right',
              animationDuration: 250,
            }}
          >
            <Stack.Screen name="index" options={{ animation: 'fade' }} />
            <Stack.Screen name="welcome" options={{ animation: 'fade' }} />
            <Stack.Screen name="(auth)" options={{ animation: 'fade' }} />
            <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />

            <Stack.Screen name="chat/[id]" />

            <Stack.Screen
              name="call/voice"
              options={{ animation: 'fade', presentation: 'fullScreenModal' }}
            />
            <Stack.Screen
              name="call/video"
              options={{ animation: 'fade', presentation: 'fullScreenModal' }}
            />
            <Stack.Screen
              name="call/incoming"
              options={{ animation: 'fade', presentation: 'fullScreenModal' }}
            />

            <Stack.Screen name="girl/index" />
            <Stack.Screen name="girl/[id]" />
            <Stack.Screen name="girl/onboarding" />
            <Stack.Screen name="privacy" />
            <Stack.Screen name="terms" />

            <Stack.Screen
              name="wallet/buy-coins"
              options={{ presentation: 'modal' }}
            />
            <Stack.Screen name="wallet/transactions" />
            <Stack.Screen
              name="wallet/redeem"
              options={{ presentation: 'modal' }}
            />

            <Stack.Screen name="gifts" options={{ presentation: 'modal' }} />
            <Stack.Screen name="notifications" />
            <Stack.Screen name="settings" />
            <Stack.Screen name="subscription" />
            <Stack.Screen name="referral" />
            <Stack.Screen name="search" />
            <Stack.Screen name="favorites" />
            <Stack.Screen name="blocked" />
            <Stack.Screen name="support" />
            <Stack.Screen name="support/[id]" />
            <Stack.Screen name="profile/edit" />

            <Stack.Screen name="+not-found" />
          </Stack>
        </SocketProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
});