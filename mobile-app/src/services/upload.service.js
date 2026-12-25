// ============================================
// Upload Service — Image/Video Upload
// ============================================

import api from './api';

export const uploadService = {
  // ============================================
  // Upload single image
  // ============================================
  uploadImage: async (asset, folder = 'temp') => {
    try {
      const formData = new FormData();
      formData.append('image', {
        uri: asset.uri,
        type: asset.mimeType || 'image/jpeg',
        name: asset.fileName || 'image.jpg',
      });

      const res = await api.post(`/upload/${folder}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 60000,
      });

      return res.data?.data;
    } catch (error) {
      console.error('Upload image error:', error);
      throw error;
    }
  },

  // ============================================
  // Upload chat media (image/video)
  // ============================================
  uploadChatMedia: async (asset) => {
    try {
      const formData = new FormData();
      const isVideo = asset.type === 'video';

      formData.append('file', {
        uri: asset.uri,
        type: asset.mimeType || (isVideo ? 'video/mp4' : 'image/jpeg'),
        name: asset.fileName || (isVideo ? 'video.mp4' : 'image.jpg'),
      });

      const res = await api.post('/upload/chat', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 120000, // 2 minutes for video
      });

      return res.data?.data;
    } catch (error) {
      console.error('Upload chat media error:', error);
      throw error;
    }
  },

  // ============================================
  // Upload profile image
  // ============================================
  uploadProfileImage: async (asset) => {
    try {
      const formData = new FormData();
      formData.append('image', {
        uri: asset.uri,
        type: asset.mimeType || 'image/jpeg',
        name: 'profile.jpg',
      });

      const res = await api.post('/upload/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 60000,
      });

      return res.data?.data;
    } catch (error) {
      console.error('Upload profile error:', error);
      throw error;
    }
  },

  // ============================================
  // Upload verification documents
  // ============================================
  uploadVerification: async (asset, type = 'idProof') => {
    try {
      const formData = new FormData();
      formData.append('file', {
        uri: asset.uri,
        type: asset.mimeType || 'image/jpeg',
        name: `${type}.jpg`,
      });

      const res = await api.post('/upload/verification', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 60000,
      });

      return res.data?.data;
    } catch (error) {
      console.error('Upload verification error:', error);
      throw error;
    }
  },
};

export default uploadService;