// ============================================
// Image URL Utility — Bond (FULLY FIXED)
// Handles relative URLs, localhost, absolute URLs
// ============================================

import { PUBLIC_URL } from './constants';

/**
 * Normalize image URL
 * - If already absolute (http/https) → return as-is (fix localhost)
 * - If relative (/uploads/...) → prepend PUBLIC_URL
 * - If null/empty → return null
 * - If empty string → return null
 */
export const getImageUrl = (url) => {
  // ✅ Handle null / undefined / empty
  if (!url) return null;
  if (typeof url !== 'string') return null;

  const trimmed = url.trim();
  if (!trimmed) return null;

  // ✅ Already absolute
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    // Fix localhost URLs (won't work on physical device)
    if (trimmed.includes('localhost')) {
      return trimmed.replace(/https?:\/\/localhost(:\d+)?/, PUBLIC_URL);
    }
    // Fix 127.0.0.1
    if (trimmed.includes('127.0.0.1')) {
      return trimmed.replace(/https?:\/\/127\.0\.0\.1(:\d+)?/, PUBLIC_URL);
    }
    return trimmed;
  }

  // ✅ Relative URL (/uploads/...)
  if (trimmed.startsWith('/')) {
    return `${PUBLIC_URL}${trimmed}`;
  }

  // ✅ Just filename (e.g., "rose.png")
  return `${PUBLIC_URL}/${trimmed}`;
};

/**
 * Get avatar URL — same as getImageUrl
 */
export const getAvatarUrl = (url) => {
  return getImageUrl(url);
};

/**
 * ✅ Debug helper — logs URL conversion
 */
export const debugImageUrl = (url) => {
  const result = getImageUrl(url);
  console.log('🖼️ Image URL:', { input: url, output: result, PUBLIC_URL });
  return result;
};

export default {
  getImageUrl,
  getAvatarUrl,
  debugImageUrl,
};