// ============================================
// Call Store (Zustand)
// ============================================

import { create } from 'zustand';

const useCallStore = create((set, get) => ({
  // ============================================
  // State
  // ============================================
  activeCall: null,
  incomingCall: null,
  callStatus: 'idle', // idle | initiating | ringing | connected | ended
  isMuted: false,
  isVideoEnabled: true,
  isSpeakerOn: false,
  callDuration: 0,

  // ============================================
  // Set Incoming Call (from socket)
  // ============================================
  setIncomingCall: (call) =>
    set({
      incomingCall: call,
      callStatus: 'ringing',
    }),

  // ============================================
  // Set Active Call
  // ============================================
  setActiveCall: (call) =>
    set({
      activeCall: call,
      incomingCall: null,
    }),

  // ============================================
  // Set Call Status
  // ============================================
  setCallStatus: (status) => set({ callStatus: status }),

  // ============================================
  // Toggle Mute
  // ============================================
  toggleMute: () => set({ isMuted: !get().isMuted }),

  // ============================================
  // Toggle Video
  // ============================================
  toggleVideo: () => set({ isVideoEnabled: !get().isVideoEnabled }),

  // ============================================
  // Toggle Speaker
  // ============================================
  toggleSpeaker: () => set({ isSpeakerOn: !get().isSpeakerOn }),

  // ============================================
  // Set Duration
  // ============================================
  setDuration: (seconds) => set({ callDuration: seconds }),

  // ============================================
  // Increment Duration
  // ============================================
  incrementDuration: () => set({ callDuration: get().callDuration + 1 }),

  // ============================================
  // End Call (reset)
  // ============================================
  endCall: () =>
    set({
      activeCall: null,
      incomingCall: null,
      callStatus: 'idle',
      isMuted: false,
      isVideoEnabled: true,
      isSpeakerOn: false,
      callDuration: 0,
    }),

  // ============================================
  // Clear All
  // ============================================
  clearAll: () => get().endCall(),
}));

export default useCallStore;