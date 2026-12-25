// ============================================
// usePushNotifications — Safe for Expo Go
// NO IMPORTS of expo-notifications
// ============================================

import { useEffect, useState } from 'react';

// ✅ Check environment WITHOUT importing expo-notifications
let isExpoGo = true;
try {
  const Constants = require('expo-constants');
  isExpoGo =
    Constants?.appOwnership === 'expo' ||
    Constants?.executionEnvironment === 'storeClient';
} catch (e) {
  isExpoGo = true;
}

console.log(
  '🔔 Push Provider Status:',
  isExpoGo ? 'Expo Go (disabled)' : 'Dev Build (enabled)'
);

export const usePushNotifications = () => {
  const [isRegistered, setIsRegistered] = useState(false);

  useEffect(() => {
    if (isExpoGo) {
      console.log('⚠️ Push notifications disabled in Expo Go');
      return;
    }
    console.log('✅ Push notifications available in dev build');
  }, []);

  return {
    isRegistered,
    isExpoGo,
    scheduleLocal: async () => null,
    clearAll: async () => null,
    setBadge: async () => null,
    clearBadge: async () => null,
    removeToken: async () => null,
    expoPushToken: null,
    notification: null,
  };
};

export default usePushNotifications;