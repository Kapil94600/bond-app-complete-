// ============================================
// Axios Instance with Interceptors (FULLY FIXED)
// ============================================

import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL, STORAGE_KEYS } from '../utils/constants';

// ✅ DEBUG LOGS — env verify karne ke liye
console.log('🌐 ================================');
console.log('🌐 API_URL from .env:', API_URL);
console.log('🌐 ================================');

const api = axios.create({
  baseURL: API_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

// ─── Request Interceptor ───
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);

      const publicRoutes = [
        '/auth/request-otp',
        '/auth/verify-otp',
        '/auth/refresh-token',
        '/auth/firebase-login',
        '/subscriptions/plans',
        '/gifts/active',
        '/gifts/top',
        '/banners/active',
        '/app-versions/check',
        '/app-versions/latest',
        '/maintenance/status',
      ];

      const isPublic = publicRoutes.some((route) =>
        config.url?.includes(route)
      );

      if (token && !isPublic) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      // ✅ Debug log
      console.log('📤 API Request:', config.method?.toUpperCase(), config.baseURL + config.url);

      return config;
    } catch (error) {
      return config;
    }
  },
  (error) => Promise.reject(error)
);

// ─── Response Interceptor with Refresh ───
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error);
    else prom.resolve(token);
  });
  failedQueue = [];
};

// ✅ Force logout helper
const forceLogout = async () => {
  try {
    await AsyncStorage.multiRemove([
      STORAGE_KEYS.ACCESS_TOKEN,
      STORAGE_KEYS.REFRESH_TOKEN,
      STORAGE_KEYS.USER,
    ]);

    try {
      const useAuthStore = require('../store/authStore').default;
      useAuthStore.setState({
        user: null,
        accessToken: null,
        refreshToken: null,
        isAuthenticated: false,
      });
    } catch (e) {
      // silent
    }

    try {
      const { router } = require('expo-router');
      router.replace('/(auth)/login');
    } catch (e) {
      // silent
    }
  } catch (e) {
    // silent
  }
};

api.interceptors.response.use(
  (response) => {
    // ✅ Success log
    console.log('✅ API Success:', response.config.url, response.status);
    return response;
  },
  async (error) => {
    // ✅ Error log — YE ZAROORI HAI
    console.error('❌ ================================');
    console.error('❌ API Error:');
    console.error('   URL:', error.config?.url);
    console.error('   Base URL:', error.config?.baseURL);
    console.error(
      '   Full URL:',
      (error.config?.baseURL || '') + (error.config?.url || '')
    );
    console.error('   Status:', error.response?.status);
    console.error('   Data:', error.response?.data);
    console.error('   Message:', error.message);
    console.error('❌ ================================');

    const originalRequest = error.config;

    // ✅ If no config, just reject
    if (!originalRequest) return Promise.reject(error);

    // ✅ If already retried, don't loop
    if (originalRequest._retry) return Promise.reject(error);

    // ✅ Skip refresh for auth routes
    const skipRefreshRoutes = [
      '/auth/request-otp',
      '/auth/verify-otp',
      '/auth/refresh-token',
      '/auth/firebase-login',
    ];
    if (skipRefreshRoutes.some((r) => originalRequest.url?.includes(r))) {
      return Promise.reject(error);
    }

    // ✅ Only handle 401
    if (error.response?.status !== 401) {
      return Promise.reject(error);
    }

    // ✅ If already refreshing, queue this request
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      })
        .then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        })
        .catch((err) => Promise.reject(err));
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      const refreshToken = await AsyncStorage.getItem(
        STORAGE_KEYS.REFRESH_TOKEN
      );

      if (!refreshToken) {
        console.log('⚠️ No refresh token — logging out');
        processQueue(new Error('No refresh token'));
        await forceLogout();
        return Promise.reject(error);
      }

      const response = await axios.post(`${API_URL}/auth/refresh-token`, {
        refreshToken,
      });

      if (!response.data?.success) {
        throw new Error('Refresh failed');
      }

      const { accessToken } = response.data.data;

      if (!accessToken) {
        throw new Error('No access token in response');
      }

      await AsyncStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, accessToken);

      originalRequest.headers.Authorization = `Bearer ${accessToken}`;

      processQueue(null, accessToken);

      try {
        const useAuthStore = require('../store/authStore').default;
        useAuthStore.setState({ accessToken });
      } catch (e) {
        // silent
      }

      return api(originalRequest);
    } catch (refreshError) {
      console.log('❌ Token refresh failed:', refreshError.message);

      processQueue(refreshError, null);

      await forceLogout();

      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

export default api;