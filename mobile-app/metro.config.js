const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

// 🔥 Better file watching — Windows/Network drives ke liye
config.watchFolders = [__dirname];

// 🔥 Ensure webp support
config.resolver.assetExts = [
  ...config.resolver.assetExts,
  'webp',
];

// ✅ Fast Refresh improvements
config.transformer = {
  ...config.transformer,
  getTransformOptions: async () => ({
    transform: {
      experimentalImportSupport: false,
      inlineRequires: true,
    },
  }),
};

// ✅ Reduce watchman pressure on Windows
config.resolver.useWatchman = false; // Windows pe watchman problems deta hai

// ✅ Faster rebuilds
config.maxWorkers = 4; // Kam workers = less memory, more stable

module.exports = config;