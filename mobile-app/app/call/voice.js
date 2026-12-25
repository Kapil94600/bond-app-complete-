// ============================================
// Voice Call Screen — Bond
// ============================================

import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Animated,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Avatar } from '../../src/components/ui';
import useWebRTC from '../../src/hooks/useWebRTC';
import callService from '../../src/services/call.service';
import socketService from '../../src/services/socket.service';
import colors from '../../src/utils/colors';
import { SOCKET_EVENTS } from '../../src/utils/constants';
import { formatDuration } from '../../src/utils/format';

export default function VoiceCallScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const {
    targetUserId,
    targetName,
    targetImage,
    isCaller: isCallerParam,
    callId: incomingCallId,
  } = params;

  const isCaller = isCallerParam === 'true';

  // ✅ Destructure only what we need
  const {
    isConnected,
    startCall,
    acceptCall,
    toggleMute,
    endCall,
  } = useWebRTC();

  const [callId, setCallId] = useState(incomingCallId || null);
  const [callStatus, setCallStatus] = useState('initiating');
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [callError, setCallError] = useState(null);

  const durationInterval = useRef(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // ============================================
  // Initialize Call
  // ============================================
  useEffect(() => {
    let mounted = true;

    const initCall = async () => {
      try {
        if (isCaller) {
          setCallStatus('initiating');
          const call = await callService.initiateCall({
            receiverId: targetUserId,
            type: 'VOICE',
          });

          if (!mounted) return;
          setCallId(call.data?.data?.id);
        } else {
          setCallStatus('connected');
          const call = await callService.acceptCall(callId);
          const offer = call.data?.data?.offer;

          if (offer && mounted) {
            await acceptCall(callId, targetUserId, offer, false);
          }
        }
      } catch (error) {
        console.error('❌ Call init error:', error);
        if (mounted) {
          setCallError(error.response?.data?.message || 'Could not start call');
          setCallStatus('ended');
        }
      }
    };

    initCall();

    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ============================================
  // Socket: call accepted / ended
  // ============================================
  useEffect(() => {
    const unsubAccepted = socketService.on(
      SOCKET_EVENTS.CALL_ACCEPTED,
      async (data) => {
        if (data.callId === callId || !callId) {
          try {
            await startCall(data.callId || callId, targetUserId, false);
            setCallStatus('connected');
          } catch (error) {
            console.error('❌ Start WebRTC failed:', error);
            setCallError('Failed to connect');
            setCallStatus('ended');
          }
        }
      }
    );

    const unsubEnded = socketService.on(SOCKET_EVENTS.CALL_ENDED, (data) => {
      if (data.callId === callId) {
        handleRemoteEnd();
      }
    });

    const unsubRejected = socketService.on(
      SOCKET_EVENTS.CALL_REJECTED,
      (data) => {
        if (data.callId === callId) {
          Alert.alert('Call Declined', `${targetName || 'User'} declined the call`);
          handleRemoteEnd();
        }
      }
    );

    const unsubMissed = socketService.on(SOCKET_EVENTS.CALL_MISSED, (data) => {
      if (data.callId === callId) {
        Alert.alert('Missed Call', 'No answer');
        handleRemoteEnd();
      }
    });

    return () => {
      unsubAccepted?.();
      unsubEnded?.();
      unsubRejected?.();
      unsubMissed?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [callId, targetUserId]);

  // ============================================
  // Duration Timer
  // ============================================
  useEffect(() => {
    if (callStatus === 'connected') {
      durationInterval.current = setInterval(() => {
        setDuration((d) => d + 1);
      }, 1000);
    }

    return () => {
      if (durationInterval.current) {
        clearInterval(durationInterval.current);
      }
    };
  }, [callStatus]);

  // ============================================
  // Pulsing Animation
  // ============================================
  useEffect(() => {
    if (callStatus === 'initiating' || callStatus === 'ringing') {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.15,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      );
      pulse.start();
      return () => pulse.stop();
    }
  }, [callStatus, pulseAnim]);

  // ============================================
  // Handlers
  // ============================================
  const handleMute = () => {
    const muted = toggleMute();
    setIsMuted(muted);
  };

  const handleEndCall = async () => {
    try {
      if (callId) {
        await callService.endCall(callId);
        socketService.emit(SOCKET_EVENTS.CALL_END, {
          callId,
          targetUserId,
        });
      }
    } catch (error) {
      console.error('❌ End call error:', error);
    }

    endCall();
    router.back();
  };

  const handleRemoteEnd = () => {
    setCallStatus('ended');
    endCall();
    setTimeout(() => {
      router.back();
    }, 500);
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
      <View style={styles.blob1} />
      <View style={styles.blob2} />

      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <View style={styles.header}>
          <Text style={styles.callType}>
            {callStatus === 'connected'
              ? 'Voice Call'
              : callStatus === 'ended'
              ? 'Call Ended'
              : 'Calling...'}
          </Text>
          {callStatus === 'connected' && (
            <Text style={styles.duration}>{formatDuration(duration)}</Text>
          )}
        </View>

        <View style={styles.avatarSection}>
          <Animated.View
            style={[
              styles.avatarGlow,
              { transform: [{ scale: pulseAnim }] },
            ]}
          />
          <View style={styles.avatarWrapper}>
            <Avatar
              source={targetImage}
              name={targetName}
              size="2xl"
              showRing
            />
          </View>

          <Text style={styles.name}>{targetName || 'Unknown'}</Text>

          <View style={styles.statusPill}>
            <View
              style={[
                styles.statusDot,
                {
                  backgroundColor:
                    callStatus === 'connected'
                      ? colors.success
                      : callStatus === 'ended'
                      ? colors.error
                      : colors.warning,
                },
              ]}
            />
            <Text style={styles.statusText}>
              {callStatus === 'connected'
                ? 'Connected'
                : callStatus === 'ended'
                ? callError || 'Ended'
                : 'Ringing...'}
            </Text>
          </View>

          {isConnected && (
            <Text style={styles.encryptedText}>
              <Ionicons name="lock-closed" size={10} color="rgba(255,255,255,0.6)" />{' '}
              End-to-end encrypted
            </Text>
          )}
        </View>

        <View style={{ flex: 1 }} />

        {callStatus !== 'ended' && (
          <View style={styles.controlsSection}>
            <View style={styles.controls}>
              <TouchableOpacity
                onPress={handleMute}
                style={[
                  styles.controlBtn,
                  isMuted && styles.controlBtnActive,
                ]}
                activeOpacity={0.8}
              >
                <Ionicons
                  name={isMuted ? 'mic-off' : 'mic'}
                  size={26}
                  color={isMuted ? colors.primary : colors.textWhite}
                />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleEndCall}
                style={styles.endBtn}
                activeOpacity={0.85}
              >
                <LinearGradient
                  colors={['#EF4444', '#DC2626']}
                  style={styles.endBtnGradient}
                >
                  <Ionicons
                    name="call"
                    size={32}
                    color={colors.textWhite}
                    style={{ transform: [{ rotate: '135deg' }] }}
                  />
                </LinearGradient>
              </TouchableOpacity>

              <View style={styles.controlBtnPlaceholder} />
            </View>

            <View style={styles.labelsRow}>
              <Text style={styles.label}>Mute</Text>
              <Text style={styles.label}>End</Text>
              <Text style={styles.label}> </Text>
            </View>
          </View>
        )}

        {callStatus === 'ended' && (
          <View style={styles.endedSection}>
            <TouchableOpacity
              onPress={() => router.back()}
              style={styles.backBtn}
              activeOpacity={0.85}
            >
              <Ionicons name="arrow-back" size={20} color={colors.textWhite} />
              <Text style={styles.backBtnText}>Back</Text>
            </TouchableOpacity>
          </View>
        )}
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
  header: {
    paddingTop: 20,
    alignItems: 'center',
    gap: 4,
  },
  callType: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.75)',
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  duration: {
    fontSize: 16,
    color: colors.textWhite,
    fontWeight: '700',
    letterSpacing: 1,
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
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  avatarWrapper: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
  },
  name: {
    fontSize: 28,
    fontWeight: '900',
    color: colors.textWhite,
    letterSpacing: -0.5,
    marginTop: 8,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 6,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 999,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textWhite,
    letterSpacing: 0.3,
  },
  encryptedText: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.6)',
    fontWeight: '500',
    marginTop: 4,
  },
  controlsSection: {
    paddingBottom: 40,
    paddingHorizontal: 32,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
  },
  controlBtn: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  controlBtnActive: {
    backgroundColor: colors.textWhite,
  },
  controlBtnPlaceholder: {
    width: 64,
    height: 64,
  },
  endBtn: {
    shadowColor: '#EF4444',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 12,
  },
  endBtnGradient: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  labelsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 12,
    gap: 56,
  },
  label: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.7)',
    fontWeight: '600',
    letterSpacing: 0.5,
    width: 60,
    textAlign: 'center',
  },
  endedSection: {
    paddingBottom: 40,
    alignItems: 'center',
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 14,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  backBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textWhite,
  },
});