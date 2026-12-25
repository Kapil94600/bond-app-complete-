// ============================================
// Video Call Screen — Full WebRTC
// ============================================

import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Dimensions,
  Animated,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RTCView } from 'react-native-webrtc';

import { Avatar } from '../../src/components/ui';
import useWebRTC from '../../src/hooks/useWebRTC';
import callService from '../../src/services/call.service';
import socketService from '../../src/services/socket.service';
import colors from '../../src/utils/colors';
import { SOCKET_EVENTS } from '../../src/utils/constants';
import { formatDuration } from '../../src/utils/format';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

export default function VideoCallScreen() {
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

  const {
    localStream,
    remoteStream,
    isConnected,
    startCall,
    acceptCall,
    toggleMute,
    toggleVideo,
    switchCamera,
    endCall,
  } = useWebRTC();

  const [callId, setCallId] = useState(incomingCallId || null);
  const [callStatus, setCallStatus] = useState('initiating');
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [callError, setCallError] = useState(null);

  const durationInterval = useRef(null);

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
            type: 'VIDEO',
          });

          if (!mounted) return;
          setCallId(call.data.data.id);
        } else {
          setCallStatus('connected');
          const call = await callService.acceptCall(callId);
          const offer = call.data?.data?.offer;

          if (offer) {
            await acceptCall(callId, targetUserId, offer, true);
          }
        }
      } catch (error) {
        console.error('❌ Video call init error:', error);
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
  // Socket listeners
  // ============================================
  useEffect(() => {
    const unsubAccepted = socketService.on(
      SOCKET_EVENTS.CALL_ACCEPTED,
      async (data) => {
        if (data.callId === callId || !callId) {
          try {
            await startCall(data.callId || callId, targetUserId, true);
            setCallStatus('connected');
          } catch (error) {
            console.error('❌ Start WebRTC failed:', error);
            setCallError('Failed to connect');
            setCallStatus('ended');
          }
        }
      }
    );

    const unsubEnded = socketService.on(
      SOCKET_EVENTS.CALL_ENDED,
      (data) => {
        if (data.callId === callId) handleRemoteEnd();
      }
    );

    const unsubRejected = socketService.on(
      SOCKET_EVENTS.CALL_REJECTED,
      (data) => {
        if (data.callId === callId) {
          Alert.alert('Call Declined', `${targetName} declined the call`);
          handleRemoteEnd();
        }
      }
    );

    return () => {
      unsubAccepted?.();
      unsubEnded?.();
      unsubRejected?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [callId, targetUserId]);

  // ============================================
  // Duration timer
  // ============================================
  useEffect(() => {
    if (callStatus === 'connected') {
      durationInterval.current = setInterval(() => {
        setDuration((d) => d + 1);
      }, 1000);
    }
    return () => {
      if (durationInterval.current) clearInterval(durationInterval.current);
    };
  }, [callStatus]);

  // ============================================
  // Handlers
  // ============================================
  const handleMute = () => {
    const muted = toggleMute();
    setIsMuted(muted);
  };

  const handleVideoToggle = () => {
    const off = toggleVideo();
    setIsVideoOff(off);
  };

  const handleSwitchCamera = () => {
    switchCamera();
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
    setTimeout(() => router.back(), 500);
  };

  // ============================================
  // Render
  // ============================================
  return (
    <View style={styles.container}>
      {/* ============================================
          Remote Video (Full screen)
      ============================================ */}
      {remoteStream ? (
        <RTCView
          streamURL={remoteStream.toURL()}
          style={styles.remoteVideo}
          objectFit="cover"
        />
      ) : (
        <LinearGradient
          colors={['#1E1B4B', '#4C1D95', '#7C3AED']}
          style={styles.remoteVideo}
        >
          <View style={styles.remotePlaceholder}>
            <Avatar
              source={targetImage}
              name={targetName}
              size="2xl"
              showRing
            />
            <Text style={styles.remoteName}>{targetName || 'User'}</Text>
            <Text style={styles.remoteStatus}>
              {callStatus === 'connected'
                ? 'Connected'
                : callStatus === 'ended'
                ? callError || 'Ended'
                : 'Connecting...'}
            </Text>
          </View>
        </LinearGradient>
      )}

      {/* ============================================
          Local Video (small, corner)
      ============================================ */}
      {localStream && (
        <View style={styles.localVideoWrapper}>
          <RTCView
            streamURL={localStream.toURL()}
            style={styles.localVideo}
            objectFit="cover"
            mirror={true}
            zOrder={1}
          />
          {isVideoOff && (
            <View style={styles.videoOffOverlay}>
              <Ionicons name="videocam-off" size={24} color={colors.textWhite} />
            </View>
          )}
        </View>
      )}

      {/* ============================================
          Header (Top)
      ============================================ */}
      <SafeAreaView style={styles.headerWrapper} edges={['top']}>
        <LinearGradient
          colors={['rgba(0,0,0,0.6)', 'transparent']}
          style={styles.headerGradient}
        >
          <View style={styles.headerContent}>
            <TouchableOpacity
              onPress={() => router.back()}
              style={styles.headerIconBtn}
            >
              <Ionicons name="chevron-down" size={24} color={colors.textWhite} />
            </TouchableOpacity>

            <View style={styles.headerCenter}>
              <Text style={styles.headerName} numberOfLines={1}>
                {targetName || 'User'}
              </Text>
              <Text style={styles.headerStatus}>
                {callStatus === 'connected'
                  ? formatDuration(duration)
                  : callStatus === 'ended'
                  ? 'Call ended'
                  : 'Connecting...'}
              </Text>
            </View>

            <View style={styles.headerIconBtn} />
          </View>
        </LinearGradient>
      </SafeAreaView>

      {/* ============================================
          Controls (Bottom)
      ============================================ */}
      {callStatus !== 'ended' && (
        <SafeAreaView style={styles.controlsWrapper} edges={['bottom']}>
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.7)']}
            style={styles.controlsGradient}
          >
            <View style={styles.controls}>
              {/* Mute */}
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
                  size={24}
                  color={isMuted ? colors.primary : colors.textWhite}
                />
              </TouchableOpacity>

              {/* Camera toggle */}
              <TouchableOpacity
                onPress={handleVideoToggle}
                style={[
                  styles.controlBtn,
                  isVideoOff && styles.controlBtnActive,
                ]}
                activeOpacity={0.8}
              >
                <Ionicons
                  name={isVideoOff ? 'videocam-off' : 'videocam'}
                  size={24}
                  color={isVideoOff ? colors.primary : colors.textWhite}
                />
              </TouchableOpacity>

              {/* End call */}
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
                    size={28}
                    color={colors.textWhite}
                    style={{ transform: [{ rotate: '135deg' }] }}
                  />
                </LinearGradient>
              </TouchableOpacity>

              {/* Switch camera */}
              <TouchableOpacity
                onPress={handleSwitchCamera}
                style={styles.controlBtn}
                activeOpacity={0.8}
              >
                <Ionicons
                  name="camera-reverse"
                  size={24}
                  color={colors.textWhite}
                />
              </TouchableOpacity>

              {/* Placeholder (for symmetry) */}
              <View style={styles.controlBtnPlaceholder} />
            </View>
          </LinearGradient>
        </SafeAreaView>
      )}

      {/* ============================================
          Ended state — Back button
      ============================================ */}
      {callStatus === 'ended' && (
        <SafeAreaView style={styles.endedWrapper} edges={['bottom']}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.endedBtn}
            activeOpacity={0.85}
          >
            <Ionicons name="arrow-back" size={20} color={colors.textWhite} />
            <Text style={styles.endedBtnText}>Back</Text>
          </TouchableOpacity>
        </SafeAreaView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  remoteVideo: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#1E1B4B',
  },
  remotePlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  remoteName: {
    fontSize: 26,
    fontWeight: '900',
    color: colors.textWhite,
    marginTop: 8,
    letterSpacing: -0.5,
  },
  remoteStatus: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.75)',
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  localVideoWrapper: {
    position: 'absolute',
    top: 80,
    right: 16,
    width: 110,
    height: 160,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  localVideo: {
    width: '100%',
    height: '100%',
    backgroundColor: '#000',
  },
  videoOffOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerWrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  headerGradient: {
    paddingBottom: 20,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  headerIconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  headerName: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.textWhite,
    letterSpacing: -0.3,
  },
  headerStatus: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.75)',
    fontWeight: '600',
    marginTop: 2,
  },
  controlsWrapper: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  controlsGradient: {
    paddingTop: 60,
    paddingBottom: 24,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    paddingHorizontal: 20,
  },
  controlBtn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  controlBtnActive: {
    backgroundColor: colors.textWhite,
  },
  controlBtnPlaceholder: {
    width: 56,
    height: 56,
  },
  endBtn: {
    shadowColor: '#EF4444',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 12,
  },
  endBtnGradient: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  endedWrapper: {
    position: 'absolute',
    bottom: 40,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  endedBtn: {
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
  endedBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textWhite,
  },
});