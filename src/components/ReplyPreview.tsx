import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Animated, { SlideInDown, SlideOutDown } from 'react-native-reanimated';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { COLORS } from '../constants';

interface ReplyPreviewProps {
  replyingTo: {
    text: string;
    sender: string;
  };
  onCancel: () => void;
}

const ReplyPreview: React.FC<ReplyPreviewProps> = ({ replyingTo, onCancel }) => {
  return (
    <Animated.View 
      style={styles.container}
      entering={SlideInDown.springify().damping(15)}
      exiting={SlideOutDown}
    >
      <View style={styles.content}>
        <View style={styles.indicator} />
        <View style={styles.textContainer}>
          <Text style={styles.replyingToText}>Replying to {replyingTo.sender}</Text>
          <Text style={styles.messageText} numberOfLines={1}>
            {replyingTo.text}
          </Text>
        </View>
        <TouchableOpacity onPress={onCancel} style={styles.cancelButton}>
          <Icon name="close" size={20} color={COLORS.textLight} />
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.background,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  indicator: {
    width: 4,
    height: 40,
    backgroundColor: COLORS.primary,
    borderRadius: 2,
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  replyingToText: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '600',
    marginBottom: 2,
  },
  messageText: {
    fontSize: 14,
    color: COLORS.text,
    opacity: 0.7,
  },
  cancelButton: {
    padding: 8,
  },
});

export default React.memo(ReplyPreview);