// ============================================
// Incoming Call Screen — Full WebRTC
// ============================================

import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Animated,
  Vibration,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Avatar } from '../../src/components/ui';
import callService from '../../src/services/call.service';
import socketService from '../../src/services/socket.service';
import colors from '../../src/utils/colors';
import { SOCKET_EVENTS } from '../../src/utils/constants';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

export default function IncomingCallScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const {
    callId,
    callerId,
    callerName,
    callerImage,
    type = 'VOICE',
  } = params;

  const isVideo = type === 'VIDEO';
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const vibrateIntervalRef = useRef(null);

  // ============================================
  // Vibration + Animation
  // ============================================
  useEffect(() => {
    // Pulse animation
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.15,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();

    // Vibration pattern
    Vibration.vibrate([0, 500, 500, 500], true);

    return () => {
      pulse.stop();
      Vibration.cancel();
      if (vibrateIntervalRef.current) {
        clearInterval(vibrateIntervalRef.current);
      }
    };
  }, [pulseAnim]);

  // ============================================
  // Handlers
  // ============================================
  const handleAccept = async () => {
    Vibration.cancel();

    try {
      // Accept call on backend
      const call = await callService.acceptCall(callId);

      // Navigate to call screen
      router.replace({
        pathname: isVideo ? '/call/video' : '/call/voice',
        params: {
          callId,
          targetUserId: callerId,
          targetName: callerName,
          targetImage: callerImage,
          isCaller: 'false',
          incomingOffer: JSON.stringify(call.data?.data?.offer || null),
        },
      });
    } catch (error) {
      console.error('❌ Accept call error:', error);
    }
  };

  const handleReject = async () => {
    Vibration.cancel();

    try {
      await callService.rejectCall(callId);
      socketService.emit(SOCKET_EVENTS.CALL_REJECT, {
        callId,
        callerId,
      });
    } catch (error) {
      console.error('❌ Reject call error:', error);
    }

    router.back();
  };

  // ============================================
  // Render
  // ============================================
  return (
    <LinearGradient
      colors={['#1E1B4B', '#4C1D95', '#7C3AED']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      {/* Background blobs */}
      <View style={styles.blob1} />
      <View style={styles.blob2} />

      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        {/* Top Info */}
        <View style={styles.topSection}>
          <View style={styles.callTypeBadge}>
            <Ionicons
              name={isVideo ? 'videocam' : 'call'}
              size={14}
              color={colors.textWhite}
            />
            <Text style={styles.callTypeText}>
              Incoming {isVideo ? 'Video' : 'Voice'} Call
            </Text>
          </View>
        </View>

        {/* Avatar + Name */}
        <View style={styles.avatarSection}>
          <Animated.View
            style={[
              styles.avatarGlow,
              { transform: [{ scale: pulseAnim }] },
            ]}
          />
          <View style={styles.avatarWrapper}>
            <Avatar
              source={callerImage}
              name={callerName}
              size="2xl"
              showRing
            />
          </View>

          <Text style={styles.name}>{callerName || 'Unknown'}</Text>
          <Text style={styles.subtitle}>is calling you...</Text>
        </View>

        {/* Spacer */}
        <View style={{ flex: 1 }} />

        {/* Actions */}
        <View style={styles.actionsSection}>
          {/* Reject */}
          <View style={styles.actionWrapper}>
            <TouchableOpacity
              onPress={handleReject}
              style={styles.rejectBtn}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={['#EF4444', '#DC2626']}
                style={styles.actionBtnGradient}
              >
                <Ionicons
                  name="call"
                  size={32}
                  color={colors.textWhite}
                  style={{ transform: [{ rotate: '135deg' }] }}
                />
              </LinearGradient>
            </TouchableOpacity>
            <Text style={styles.actionLabel}>Decline</Text>
          </View>

          {/* Accept */}
          <View style={styles.actionWrapper}>
            <TouchableOpacity
              onPress={handleAccept}
              style={styles.acceptBtn}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={['#10B981', '#059669']}
                style={styles.actionBtnGradient}
              >
                <Ionicons name="call" size={32} color={colors.textWhite} />
              </LinearGradient>
            </TouchableOpacity>
            <Text style={styles.actionLabel}>Accept</Text>
          </View>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  blob1: {
    position: 'absolute',
    top: -80,
    right: -80,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  blob2: {
    position: 'absolute',
    bottom: -80,
    left: -80,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  topSection: {
    paddingTop: 40,
    alignItems: 'center',
  },
  callTypeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  callTypeText: {
    fontSize: 12,
    fontWeight: '800',
    color: colors.textWhite,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  avatarSection: {
    alignItems: 'center',
    marginTop: 60,
    gap: 16,
  },
  avatarGlow: {
    position: 'absolute',
    top: -20,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  avatarWrapper: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
  },
  name: {
    fontSize: 32,
    fontWeight: '900',
    color: colors.textWhite,
    letterSpacing: -0.8,
    marginTop: 8,
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.75)',
    fontWeight: '500',
    marginTop: 4,
  },
  actionsSection: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingBottom: 60,
  },
  actionWrapper: {
    alignItems: 'center',
    gap: 12,
  },
  rejectBtn: {
    shadowColor: '#EF4444',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 12,
  },
  acceptBtn: {
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 12,
  },
  actionBtnGradient: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textWhite,
    letterSpacing: 0.3,
  },
});