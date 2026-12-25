// ============================================
// Firebase — Modular API (v22+)
// ============================================

import { Platform } from 'react-native';
import { getApp, getApps, initializeApp } from '@react-native-firebase/app';
import { getAuth, signInWithPhoneNumber, signOut } from '@react-native-firebase/auth';

// ============================================
// Initialize Firebase (singleton)
// ============================================
let _app = null;
let _auth = null;

const initFirebase = () => {
  // ✅ Web pe Firebase native SDK kaam nahi karta
  if (Platform.OS === 'web') {
    console.warn('⚠️ Firebase Phone Auth is not supported on Web');
    return { app: null, auth: null };
  }

  if (_app && _auth) return { app: _app, auth: _auth };

  _app = getApps().length === 0 ? initializeApp() : getApp();
  _auth = getAuth(_app);

  return { app: _app, auth: _auth };
};

// ============================================
// Send OTP
// ============================================
export const sendFirebaseOTP = async (phone) => {
  // ✅ Web pe error throw karo (graceful)
  if (Platform.OS === 'web') {
    throw new Error(
      'Phone verification is only available on the mobile app. Please use Android or iOS.'
    );
  }

  const { auth } = initFirebase();

  const formattedPhone = phone.startsWith('+') ? phone : `+91${phone}`;

  console.log('📱 Sending OTP to:', formattedPhone);

  const confirmationResult = await signInWithPhoneNumber(auth, formattedPhone);

  console.log('✅ Firebase confirmation received');
  return confirmationResult;
};

// ============================================
// Verify OTP
// ============================================
export const verifyFirebaseOTP = async (confirmationResult, otp) => {
  // ✅ Web pe error throw karo
  if (Platform.OS === 'web') {
    throw new Error('OTP verification is not supported on Web.');
  }

  if (!confirmationResult) {
    throw new Error('No confirmation result. Please request OTP again.');
  }

  const userCredential = await confirmationResult.confirm(otp);

  // ✅ FIX: userCredential.user.getIdToken() — user property zaroori hai
  const idToken = await userCredential.user.getIdToken();

  console.log('✅ Firebase OTP verified');
  return { userCredential, idToken };
};

// ============================================
// Sign Out
// ============================================
export const firebaseSignOut = async () => {
  if (Platform.OS === 'web') return;

  try {
    const { auth } = initFirebase();
    if (auth) await signOut(auth);
  } catch (e) {
    // ignore
  }
};

export { initFirebase };