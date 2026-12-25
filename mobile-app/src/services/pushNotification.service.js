// ============================================
// Push Notification Service — STUB (Expo Go)
// ============================================
// 
// Ye service development build me implement karenge
// Abhi Expo Go me skip hai
// ============================================

class PushNotificationService {
  async registerForPushNotifications() {
    console.log('⚠️ Push notifications require development build');
    return null;
  }

  async registerTokenWithBackend() {
    return null;
  }

  async removeToken() {
    return null;
  }

  addNotificationReceivedListener() {
    return { remove: () => {} };
  }

  addNotificationResponseListener() {
    return { remove: () => {} };
  }

  handleNotificationResponse() {
    return null;
  }

  async clearAllNotifications() {
    return null;
  }

  async setBadgeCount() {
    return null;
  }

  async scheduleLocalNotification() {
    console.log('⚠️ Local notifications require development build');
    return null;
  }
}

export default new PushNotificationService();