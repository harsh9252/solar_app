import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Download, FileText, X } from 'lucide-react-native';
import { ChatAttachment, getChatErrorMessage } from '../../../api/chat';
import { downloadFile } from '../../../api/files';
import { PickedFile } from '../../../api/upload';
import { Colors } from '../../../theme/colors';
import AuthImage from './AuthImage';

export interface ChatMessageAttachmentsProps {
  attachments: ChatAttachment[];
  isOwnMessage: boolean;
  isSent?: boolean;
}

export function ChatMessageAttachments({
  attachments,
  isOwnMessage,
  isSent = true,
}: ChatMessageAttachmentsProps) {
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  if (!attachments || attachments.length === 0) {
    return null;
  }

  const handleOpenAttachment = async (att: ChatAttachment) => {
    if (!isSent || !att.url || !att.url.startsWith('http') || downloadingId) {
      return;
    }
    setDownloadingId(att.id);
    try {
      await downloadFile(att.url, att.name, { share: true });
    } catch (err) {
      Alert.alert('Unable to open file', getChatErrorMessage(err));
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <View style={styles.list}>
      {attachments.map(att => {
        const isImage = att.fileType === 'IMAGE';
        const isRemote = att.url.startsWith('http');
        const busy = downloadingId === att.id;

        if (isImage) {
          return (
            <Pressable
              key={att.id}
              accessibilityRole="button"
              accessibilityLabel={`Open image ${att.name}`}
              disabled={!isSent || !isRemote || busy}
              onPress={() => handleOpenAttachment(att)}
              style={styles.imageWrap}
            >
              <AuthImage
                source={{ uri: att.url }}
                style={styles.image}
                resizeMode="cover"
                fallback={
                  <View style={styles.imageFallback}>
                    <FileText size={20} color="#6B7280" strokeWidth={2} />
                    <Text style={styles.imageFallbackText} numberOfLines={1}>
                      {att.name}
                    </Text>
                  </View>
                }
              />
              {busy ? (
                <View style={styles.imageBusyOverlay}>
                  <ActivityIndicator size="small" color={Colors.white} />
                </View>
              ) : null}
            </Pressable>
          );
        }

        return (
          <Pressable
            key={att.id}
            accessibilityRole="button"
            accessibilityLabel={`Download ${att.name}`}
            disabled={!isSent || !isRemote || busy}
            onPress={() => handleOpenAttachment(att)}
            style={[
              styles.fileChip,
              isOwnMessage ? styles.fileChipOwn : styles.fileChipOther,
            ]}
          >
            <FileText
              size={16}
              color={isOwnMessage ? Colors.white : Colors.primary}
              strokeWidth={2}
            />
            <Text
              numberOfLines={1}
              style={[
                styles.fileName,
                isOwnMessage ? styles.fileNameOwn : styles.fileNameOther,
              ]}
            >
              {att.name}
            </Text>
            {isSent && isRemote ? (
              busy ? (
                <ActivityIndicator
                  size="small"
                  color={isOwnMessage ? Colors.white : Colors.primary}
                />
              ) : (
                <Download
                  size={15}
                  color={isOwnMessage ? Colors.white : Colors.primary}
                  strokeWidth={2}
                />
              )
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}

export interface PendingAttachmentsStripProps {
  attachments: PickedFile[];
  onRemove: (index: number) => void;
}

export function PendingAttachmentsStrip({
  attachments,
  onRemove,
}: PendingAttachmentsStripProps) {
  if (!attachments || attachments.length === 0) {
    return null;
  }

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.pendingStrip}
      contentContainerStyle={styles.pendingStripContent}
    >
      {attachments.map((file, idx) => (
        <View key={`${file.uri}-${idx}`} style={styles.pendingChip}>
          <FileText size={14} color={Colors.primary} strokeWidth={2} />
          <Text numberOfLines={1} style={styles.pendingName}>
            {file.name}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Remove ${file.name}`}
            hitSlop={8}
            onPress={() => onRemove(idx)}
          >
            <X size={14} color="#6B7280" strokeWidth={2.2} />
          </Pressable>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 8,
  },
  imageWrap: {
    borderRadius: 10,
    overflow: 'hidden',
    position: 'relative',
  },
  image: {
    width: 196,
    height: 140,
    borderRadius: 10,
    backgroundColor: '#E5E7EB',
  },
  imageFallback: {
    width: 196,
    height: 84,
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
    gap: 4,
  },
  imageFallbackText: {
    fontSize: 12,
    color: '#4B5563',
  },
  imageBusyOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fileChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    minWidth: 160,
  },
  fileChipOwn: {
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
  },
  fileChipOther: {
    backgroundColor: '#F4F5F2',
  },
  fileName: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
  },
  fileNameOwn: {
    color: Colors.white,
  },
  fileNameOther: {
    color: '#141414',
  },
  pendingStrip: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    maxHeight: 52,
  },
  pendingStripContent: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
    alignItems: 'center',
  },
  pendingChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#E5F1EB',
    borderWidth: 1,
    borderColor: '#C5E1D2',
    maxWidth: 200,
  },
  pendingName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#141414',
    maxWidth: 140,
  },
});
