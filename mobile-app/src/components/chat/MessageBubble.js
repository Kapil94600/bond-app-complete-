// ============================================
// Message Bubble — with Reply + Reactions + Coin Cost
// ============================================

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Modal,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import colors from '../../utils/colors';
import { formatTime } from '../../utils/format';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');
const MAX_MEDIA_WIDTH = SCREEN_W * 0.65;

const REACTIONS = ['👍', '❤️', '😂', '😮', '😢', '🙏'];

export default function MessageBubble({
  message,
  isMine,
  onImagePress,
  onLongPress,
  onReply,
  onReact,
  replyToMessage,
}) {
  const [imageModal, setImageModal] = useState(false);
  const [reactionPickerVisible, setReactionPickerVisible] = useState(false);

  // ✅ Render message status (sent / delivered / read)
  const renderStatus = () => {
    if (!isMine) return null;

    if (message.isRead) {
      return <Ionicons name="checkmark-done" size={14} color={colors.info} />;
    }
    if (message.isDelivered) {
      return (
        <Ionicons
          name="checkmark-done"
          size={14}
          color="rgba(255,255,255,0.6)"
        />
      );
    }
    if (message.isPending) {
      return (
        <Ionicons
          name="time-outline"
          size={12}
          color="rgba(255,255,255,0.7)"
        />
      );
    }
    return (
      <Ionicons name="checkmark" size={14} color="rgba(255,255,255,0.6)" />
    );
  };

  const isDeleted = message.isDeletedForAll;
  const isImage = message.type === 'IMAGE';
  const isVideo = message.type === 'VIDEO';
  const isMedia = isImage || isVideo;

  // ✅ Show coin cost only on my messages (not media text bubbles)
  const showCoinCost =
    isMine && message.coinCost > 0 && !isDeleted;

  const handleMediaPress = () => {
    if (onImagePress) {
      onImagePress(message);
    } else if (isImage) {
      setImageModal(true);
    }
  };

  const handleLongPress = () => {
    if (onLongPress) {
      onLongPress(message);
    } else {
      setReactionPickerVisible(true);
    }
  };

  const handleReact = (emoji) => {
    setReactionPickerVisible(false);
    if (onReact) {
      onReact(message, emoji);
    }
  };

  const hasReactions = message.reactions && message.reactions.length > 0;

  return (
    <>
      <TouchableOpacity
        activeOpacity={0.9}
        onLongPress={handleLongPress}
        delayLongPress={400}
      >
        <View
          style={[
            styles.container,
            isMine ? styles.containerMine : styles.containerOther,
          ]}
        >
          <View
            style={[
              styles.bubble,
              isMine ? styles.bubbleMine : styles.bubbleOther,
              isMedia && styles.bubbleMedia,
            ]}
          >
            {/* ============================================
                Reply preview
            ============================================ */}
            {replyToMessage && (
              <View
                style={[
                  styles.replyPreview,
                  isMine ? styles.replyPreviewMine : styles.replyPreviewOther,
                ]}
              >
                <View style={styles.replyBar} />
                <View style={{ flex: 1 }}>
                  <Text
                    style={[
                      styles.replyName,
                      isMine && styles.replyNameMine,
                    ]}
                  >
                    {replyToMessage.sender?.name || 'User'}
                  </Text>
                  <Text
                    style={[
                      styles.replyText,
                      isMine && styles.replyTextMine,
                    ]}
                    numberOfLines={1}
                  >
                    {replyToMessage.content}
                  </Text>
                </View>
              </View>
            )}

            {/* ============================================
                Media content
            ============================================ */}
            {isMedia && message.mediaUrl && !isDeleted && (
              <TouchableOpacity
                onPress={handleMediaPress}
                activeOpacity={0.9}
                style={styles.mediaWrapper}
              >
                <Image
                  source={{ uri: message.mediaUrl }}
                  style={styles.media}
                  resizeMode="cover"
                />
                {isVideo && (
                  <View style={styles.videoOverlay}>
                    <View style={styles.playBtn}>
                      <Ionicons
                        name="play"
                        size={24}
                        color={colors.textWhite}
                      />
                    </View>
                  </View>
                )}
              </TouchableOpacity>
            )}

            {/* ============================================
                Text content
            ============================================ */}
            {(!isMedia || message.content) && (
              <Text
                style={[
                  styles.text,
                  isMine ? styles.textMine : styles.textOther,
                  isDeleted && styles.textDeleted,
                  isMedia && message.content && styles.textWithMedia,
                ]}
              >
                {message.content}
              </Text>
            )}

            {/* ============================================
                Footer — time + status + coin cost
            ============================================ */}
            <View style={styles.footer}>
              {/* ✅ Coin cost badge */}
              {showCoinCost && (
                <View style={styles.coinCostBadge}>
                  <Ionicons
                    name="diamond"
                    size={9}
                    color={colors.gold}
                  />
                  <Text style={styles.coinCostText}>
                    {message.coinCost}
                  </Text>
                </View>
              )}

              {message.isEdited && (
                <Text
                  style={[
                    styles.time,
                    isMine ? styles.timeMine : styles.timeOther,
                  ]}
                >
                  edited
                </Text>
              )}

              <Text
                style={[
                  styles.time,
                  isMine ? styles.timeMine : styles.timeOther,
                  isMedia && !message.content && styles.timeOverlay,
                ]}
              >
                {formatTime(message.createdAt)}
              </Text>

              {renderStatus()}
            </View>
          </View>

          {/* ============================================
              Reactions
          ============================================ */}
          {hasReactions && (
            <View
              style={[
                styles.reactionsRow,
                isMine ? styles.reactionsMine : styles.reactionsOther,
              ]}
            >
              {Object.entries(
                message.reactions.reduce((acc, r) => {
                  acc[r.reaction] = (acc[r.reaction] || 0) + 1;
                  return acc;
                }, {})
              ).map(([emoji, count]) => (
                <View key={emoji} style={styles.reactionChip}>
                  <Text style={styles.reactionEmoji}>{emoji}</Text>
                  {count > 1 && (
                    <Text style={styles.reactionCount}>{count}</Text>
                  )}
                </View>
              ))}
            </View>
          )}
        </View>
      </TouchableOpacity>

      {/* ============================================
          Image Viewer Modal
      ============================================ */}
      <Modal
        visible={imageModal}
        transparent
        animationType="fade"
        onRequestClose={() => setImageModal(false)}
      >
        <View style={styles.imageViewerOverlay}>
          <TouchableOpacity
            onPress={() => setImageModal(false)}
            style={styles.imageViewerClose}
          >
            <Ionicons name="close" size={28} color={colors.textWhite} />
          </TouchableOpacity>

          <Image
            source={{ uri: message.mediaUrl }}
            style={styles.imageViewerImage}
            resizeMode="contain"
          />
        </View>
      </Modal>

      {/* ============================================
          Reaction Picker
      ============================================ */}
      <Modal
        visible={reactionPickerVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setReactionPickerVisible(false)}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => setReactionPickerVisible(false)}
          style={styles.reactionOverlay}
        >
          <View style={styles.reactionPicker}>
            {REACTIONS.map((emoji) => (
              <TouchableOpacity
                key={emoji}
                onPress={() => handleReact(emoji)}
                style={styles.reactionBtn}
              >
                <Text style={styles.reactionBtnText}>{emoji}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 3,
    paddingHorizontal: 16,
  },
  containerMine: { alignItems: 'flex-end' },
  containerOther: { alignItems: 'flex-start' },
  bubble: {
    maxWidth: '80%',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
  },
  bubbleMine: {
    backgroundColor: colors.primary,
    borderBottomRightRadius: 4,
  },
  bubbleOther: {
    backgroundColor: colors.backgroundSecondary,
    borderBottomLeftRadius: 4,
  },
  bubbleMedia: {
    padding: 4,
    paddingBottom: 6,
    maxWidth: '85%',
  },

  // ─── Reply preview ───
  replyPreview: {
    flexDirection: 'row',
    padding: 8,
    borderRadius: 8,
    marginBottom: 6,
    gap: 8,
  },
  replyPreviewMine: { backgroundColor: 'rgba(255,255,255,0.15)' },
  replyPreviewOther: { backgroundColor: 'rgba(0,0,0,0.05)' },
  replyBar: {
    width: 3,
    borderRadius: 2,
    backgroundColor: colors.primaryLight,
  },
  replyName: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary,
  },
  replyNameMine: { color: colors.textWhite },
  replyText: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  replyTextMine: { color: 'rgba(255,255,255,0.9)' },

  // ─── Media ───
  mediaWrapper: {
    position: 'relative',
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 4,
  },
  media: {
    width: MAX_MEDIA_WIDTH,
    height: MAX_MEDIA_WIDTH,
    borderRadius: 14,
    backgroundColor: colors.border,
  },
  videoOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playBtn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ─── Text ───
  text: {
    fontSize: 15,
    lineHeight: 20,
  },
  textMine: { color: colors.textWhite },
  textOther: { color: colors.text },
  textDeleted: { fontStyle: 'italic', opacity: 0.7 },
  textWithMedia: { paddingHorizontal: 10, paddingTop: 4 },

  // ─── Footer ───
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
    marginTop: 4,
    paddingHorizontal: 2,
  },
  time: { fontSize: 10 },
  timeMine: { color: 'rgba(255,255,255,0.7)' },
  timeOther: { color: colors.textLight },
  timeOverlay: { color: colors.textLight },

  // ✅ Coin cost badge
  coinCostBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 5,
    paddingVertical: 1,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 999,
    marginRight: 4,
  },
  coinCostText: {
    fontSize: 9,
    fontWeight: '800',
    color: colors.gold,
  },

  // ─── Reactions ───
  reactionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginTop: -8,
    marginHorizontal: 8,
    zIndex: 1,
  },
  reactionsMine: { justifyContent: 'flex-end' },
  reactionsOther: { justifyContent: 'flex-start' },
  reactionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 6,
    paddingVertical: 2,
    backgroundColor: colors.white,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
  },
  reactionEmoji: { fontSize: 12 },
  reactionCount: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textSecondary,
  },

  // ─── Image viewer ───
  imageViewerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.95)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageViewerClose: {
    position: 'absolute',
    top: 60,
    right: 20,
    zIndex: 10,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageViewerImage: {
    width: SCREEN_W,
    height: SCREEN_H * 0.8,
  },

  // ─── Reaction picker ───
  reactionOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  reactionPicker: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: 999,
    padding: 6,
    gap: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  reactionBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reactionBtnText: { fontSize: 24 },
});