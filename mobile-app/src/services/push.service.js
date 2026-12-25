// ============================================
// Push Notification Service (Bond)
// Safe for Expo Go — auto-detects environment
// ============================================

import { Platform } from 'react-native';
import Constants from 'expo-constants';
import * as Device from 'expo-device';
import api from './api';

// ✅ Detect Expo Go
const isExpoGo = Constants.appOwnership === 'expo';

// ✅ Conditionally load notifications
let Notifications = null;
if (!isExpoGo) {
  try {
    Notifications = require('expo-notifications');
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
      }),
    });
  } catch (e) {
    console.log('⚠️ expo-notifications not loaded');
  }
}

class PushService {
  // ============================================
  // 1. Register for push notifications
  // ============================================
  async registerForPushNotifications() {
    // ✅ Skip in Expo Go
    if (isExpoGo) {
      console.log('⚠️ Push disabled in Expo Go — use dev build');
      return null;
    }

    if (!Notifications) {
      console.log('⚠️ Notifications module not available');
      return null;
    }

    if (!Device.isDevice) {
      console.log('⚠️ Push notifications only work on physical devices');
      return null;
    }

    // Check permissions
    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.log('❌ Push permission denied');
      return null;
    }

    // Get project ID
    const projectId =
      Constants?.expoConfig?.extra?.eas?.projectId ||
      Constants?.easConfig?.projectId;

    if (!projectId) {
      console.log('⚠️ EAS project ID not found');
      return null;
    }

    try {
      const token = (
        await Notifications.getExpoPushTokenAsync({ projectId })
      ).data;

      console.log('📱 Expo Push Token:', token);

      // Android channels
      if (Platform.OS === 'android') {
        await Notifications.setNotificationChannelAsync('default', {
          name: 'default',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#7C3AED',
        });

        await Notifications.setNotificationChannelAsync('chat_messages', {
          name: 'Chat Messages',
          importance: Notifications.AndroidImportance.HIGH,
          vibrationPattern: [0, 250, 250, 250],
          lightColor: '#7C3AED',
        });

        await Notifications.setNotificationChannelAsync('calls', {
          name: 'Calls',
          importance: Notifications.AndroidImportance.MAX,
          vibrationPattern: [0, 500, 500, 500],
          lightColor: '#7C3AED',
          sound: 'default',
        });

        await Notifications.setNotificationChannelAsync('coins', {
          name: 'Coins & Transactions',
          importance: Notifications.AndroidImportance.DEFAULT,
          lightColor: '#F59E0B',
        });
      }

      return token;
    } catch (error) {
      console.error('❌ Error getting push token:', error);
      return null;
    }
  }

  // ============================================
  // 2. Register token with backend
  // ============================================
  async registerTokenWithBackend(token, platform) {
    try {
      await api.post('/users/device-token', {
        token,
        platform: platform.toLowerCase(),
        deviceInfo: {
          deviceId: Device.osInternalBuildId,
          model: Device.modelName,
          version: Device.osVersion,
        },
      });
      console.log('✅ Push token registered with backend');
      return true;
    } catch (error) {
      console.error('❌ Failed to register token:', error);
      return false;
    }
  }

  // ============================================
  // 3. Unregister token
  // ============================================
  async unregisterToken(token) {
    try {
      await api.delete('/users/device-token', {
        data: { token },
      });
      console.log('✅ Push token unregistered');
      return true;
    } catch (error) {
      console.error('❌ Failed to unregister token:', error);
      return false;
    }
  }

  // ============================================
  // 4. Schedule local notification (works in Expo Go)
  // ============================================
  async scheduleLocal({ title, body, data = {}, seconds = 1 }) {
    if (!Notifications) return null;

    return Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data,
        sound: 'default',
      },
      trigger: { seconds },
    });
  }

  // ============================================
  // 5. Cancel all
  // ============================================
  async cancelAll() {
    if (!Notifications) return;
    await Notifications.cancelAllScheduledNotificationsAsync();
  }

  // ============================================
  // 6. Set badge
  // ============================================
  async setBadge(count) {
    if (!Notifications) return;
    try {
      await Notifications.setBadgeCountAsync(count);
    } catch (e) {}
  }

  async clearBadge() {
    return this.setBadge(0);
  }
}

export default new PushService();