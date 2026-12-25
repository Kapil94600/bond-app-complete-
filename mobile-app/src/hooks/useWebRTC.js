// ============================================
// useWebRTC — Full WebRTC Hook (Production)
// ============================================

import { useRef, useState, useCallback, useEffect } from 'react';
import {
  RTCPeerConnection,
  RTCIceCandidate,
  RTCSessionDescription,
  mediaDevices,
} from 'react-native-webrtc';
import socketService from '../services/socket.service';
import { SOCKET_EVENTS } from '../utils/constants';

const ICE_SERVERS = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' },
    { urls: 'stun:stun3.l.google.com:19302' },
  ],
  iceCandidatePoolSize: 10,
};

export const useWebRTC = () => {
  const peerConnectionRef = useRef(null);
  const localStreamRef = useRef(null);
  const remoteStreamRef = useRef(null);
  const callIdRef = useRef(null);
  const targetUserIdRef = useRef(null);
  const isCallerRef = useRef(false);

  const [localStream, setLocalStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionState, setConnectionState] = useState('new');

  // ============================================
  // Create Peer Connection
  // ============================================
  const createPeerConnection = useCallback(() => {
    // Close existing connection
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
    }

    const pc = new RTCPeerConnection(ICE_SERVERS);

    pc.onicecandidate = (event) => {
      if (event.candidate && targetUserIdRef.current) {
        socketService.emit(SOCKET_EVENTS.WEBRTC_ICE_CANDIDATE, {
          targetUserId: targetUserIdRef.current,
          candidate: event.candidate,
          callId: callIdRef.current,
        });
      }
    };

    pc.ontrack = (event) => {
      const [stream] = event.streams;
      if (stream) {
        setRemoteStream(stream);
        remoteStreamRef.current = stream;
        setIsConnected(true);
      }
    };

    pc.onconnectionstatechange = () => {
      console.log('🔗 Connection state:', pc.connectionState);
      setConnectionState(pc.connectionState);

      if (pc.connectionState === 'connected') {
        setIsConnected(true);
      } else if (
        pc.connectionState === 'disconnected' ||
        pc.connectionState === 'failed' ||
        pc.connectionState === 'closed'
      ) {
        setIsConnected(false);
      }
    };

    pc.oniceconnectionstatechange = () => {
      console.log('🧊 ICE state:', pc.iceConnectionState);
    };

    peerConnectionRef.current = pc;
    return pc;
  }, []);

  // ============================================
  // Get Local Media
  // ============================================
  const getLocalStream = useCallback(async (video = true) => {
    try {
      const stream = await mediaDevices.getUserMedia({
        audio: true,
        video: video
          ? {
              width: 640,
              height: 480,
              frameRate: 30,
              facingMode: 'user',
            }
          : false,
      });

      localStreamRef.current = stream;
      setLocalStream(stream);
      return stream;
    } catch (error) {
      console.error('❌ getUserMedia error:', error);
      throw error;
    }
  }, []);

  // ============================================
  // Start Call (Caller)
  // ============================================
  const startCall = useCallback(
    async (callId, targetUserId, videoEnabled = true) => {
      callIdRef.current = callId;
      targetUserIdRef.current = targetUserId;
      isCallerRef.current = true;

      const stream = await getLocalStream(videoEnabled);
      const pc = createPeerConnection();

      // Add local tracks
      stream.getTracks().forEach((track) => pc.addTrack(track, stream));

      // Create offer
      const offer = await pc.createOffer({});
      await pc.setLocalDescription(offer);

      // Send offer via socket
      socketService.emit(SOCKET_EVENTS.WEBRTC_OFFER, {
        targetUserId,
        offer,
        callId,
      });

      return stream;
    },
    [createPeerConnection, getLocalStream]
  );

  // ============================================
  // Accept Call (Receiver)
  // ============================================
  const acceptCall = useCallback(
    async (callId, callerId, offer, videoEnabled = true) => {
      callIdRef.current = callId;
      targetUserIdRef.current = callerId;
      isCallerRef.current = false;

      const stream = await getLocalStream(videoEnabled);
      const pc = createPeerConnection();

      // Add local tracks
      stream.getTracks().forEach((track) => pc.addTrack(track, stream));

      // Set remote offer
      await pc.setRemoteDescription(new RTCSessionDescription(offer));

      // Create answer
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);

      // Send answer via socket
      socketService.emit(SOCKET_EVENTS.WEBRTC_ANSWER, {
        targetUserId: callerId,
        answer,
        callId,
      });

      return stream;
    },
    [createPeerConnection, getLocalStream]
  );

  // ============================================
  // Handle Offer (Receiver)
  // ============================================
  const handleOffer = useCallback(async (from, offer, callId) => {
    if (!peerConnectionRef.current) return;

    const pc = peerConnectionRef.current;
    await pc.setRemoteDescription(new RTCSessionDescription(offer));
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);

    socketService.emit(SOCKET_EVENTS.WEBRTC_ANSWER, {
      targetUserId: from,
      answer,
      callId,
    });
  }, []);

  // ============================================
  // Handle Answer (Caller)
  // ============================================
  const handleAnswer = useCallback(async (answer) => {
    if (!peerConnectionRef.current) return;

    await peerConnectionRef.current.setRemoteDescription(
      new RTCSessionDescription(answer)
    );
  }, []);

  // ============================================
  // Handle ICE Candidate
  // ============================================
  const handleICECandidate = useCallback(async (candidate) => {
    if (!peerConnectionRef.current) return;

    try {
      await peerConnectionRef.current.addIceCandidate(
        new RTCIceCandidate(candidate)
      );
    } catch (error) {
      console.error('❌ Add ICE candidate error:', error);
    }
  }, []);

  // ============================================
  // Toggle Mute
  // ============================================
  const toggleMute = useCallback(() => {
    if (!localStreamRef.current) return false;
    const audioTrack = localStreamRef.current.getAudioTracks()[0];
    if (audioTrack) {
      audioTrack.enabled = !audioTrack.enabled;
      return !audioTrack.enabled;
    }
    return false;
  }, []);

  // ============================================
  // Toggle Video
  // ============================================
  const toggleVideo = useCallback(() => {
    if (!localStreamRef.current) return false;
    const videoTrack = localStreamRef.current.getVideoTracks()[0];
    if (videoTrack) {
      videoTrack.enabled = !videoTrack.enabled;
      return !videoTrack.enabled;
    }
    return false;
  }, []);

  // ============================================
  // Switch Camera
  // ============================================
  const switchCamera = useCallback(() => {
    if (!localStreamRef.current) return;
    const videoTrack = localStreamRef.current.getVideoTracks()[0];
    if (videoTrack && videoTrack._switchCamera) {
      videoTrack._switchCamera();
    }
  }, []);

  // ============================================
  // End Call
  // ============================================
  const endCall = useCallback(() => {
    // Stop local tracks
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => track.stop());
      localStreamRef.current = null;
    }

    // Close peer connection
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
      peerConnectionRef.current = null;
    }

    // Reset state
    setLocalStream(null);
    setRemoteStream(null);
    setIsConnected(false);
    setConnectionState('new');
    callIdRef.current = null;
    targetUserIdRef.current = null;
    isCallerRef.current = false;
  }, []);

  // ============================================
  // Socket Listeners
  // ============================================
  useEffect(() => {
    const unsubOffer = socketService.on(
      SOCKET_EVENTS.WEBRTC_OFFER,
      (data) => {
        handleOffer(data.from, data.offer, data.callId);
      }
    );

    const unsubAnswer = socketService.on(
      SOCKET_EVENTS.WEBRTC_ANSWER,
      (data) => {
        handleAnswer(data.answer);
      }
    );

    const unsubICE = socketService.on(
      SOCKET_EVENTS.WEBRTC_ICE_CANDIDATE,
      (data) => {
        handleICECandidate(data.candidate);
      }
    );

    return () => {
      unsubOffer?.();
      unsubAnswer?.();
      unsubICE?.();
    };
  }, [handleOffer, handleAnswer, handleICECandidate]);

  // ============================================
  // Cleanup on Unmount
  // ============================================
  useEffect(() => {
    return () => {
      localStreamRef.current?.getTracks().forEach((t) => t.stop());
      peerConnectionRef.current?.close();
    };
  }, []);

  return {
    localStream,
    remoteStream,
    isConnected,
    connectionState,
    startCall,
    acceptCall,
    toggleMute,
    toggleVideo,
    switchCamera,
    endCall,
    isCaller: isCallerRef.current,
  };
};

export default useWebRTC;