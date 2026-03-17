import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  runOnJS,
  interpolate,
} from 'react-native-reanimated';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { Message } from '../types';
import { COLORS } from '../constants';
import FeedbackChips from './FeedbackChips';

interface ChatMessageProps {
  message: Message;
  isUser: boolean;
  onSwipeToReply: (messageId: string) => void;
  onLongPress: (messageId: string, x: number, y: number) => void;
  onReaction: (messageId: string, reaction: string) => void;
  onFeedback: (messageId: string, type: 'liked' | 'disliked', reasons?: string[]) => void;
}

const ChatMessage: React.FC<ChatMessageProps> = ({
  message,
  isUser,
  onSwipeToReply,
  onLongPress,
  onReaction,
  onFeedback,
}) => {
  const translateX = useSharedValue(0);
  const [showFeedbackChips, setShowFeedbackChips] = useState(false);
  const [selectedReasons, setSelectedReasons] = useState<string[]>([]);
  const messageRef = useRef<View>(null);
  
  const longPressActive = useSharedValue(false);

  const isAIMessage = message.sender === 'ai_astrologer';

  const handleLongPressCallback = () => {
    messageRef.current?.measure((x, y, width, height, pageX, pageY) => {
      const centerX = pageX + width / 2;
      const centerY = pageY - 20;
      runOnJS(onLongPress)(message.id, centerX, centerY);
    });
  };

  const longPressGesture = Gesture.LongPress()
    .minDuration(500)
    .onStart(() => {
      longPressActive.value = true;
      runOnJS(handleLongPressCallback)();
    })
    .onEnd(() => {
      longPressActive.value = false;
    });

  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      if (event.translationX > 0 && !longPressActive.value) {
        translateX.value = event.translationX;
      }
    })
    .onEnd(() => {
      if (translateX.value > 50 && !longPressActive.value) {
        runOnJS(onSwipeToReply)(message.id);
      }
      translateX.value = withSpring(0, { 
        damping: 15, 
        stiffness: 150,
        mass: 1,
      });
    })
    .activeOffsetX([10, -10])
    .failOffsetY([-10, 10])
    .simultaneousWithExternalGesture(longPressGesture);

  const composedGestures = Gesture.Race(panGesture, longPressGesture);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const replyIndicatorStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [0, 50], [0, 1]),
    transform: [{ scale: interpolate(translateX.value, [0, 50], [0.8, 1]) }],
  }));

  const handleFeedback = (type: 'liked' | 'disliked') => {
    if (type === 'disliked') {
      setShowFeedbackChips(true);
      onFeedback(message.id, type);
    } else {
      onFeedback(message.id, type);
      setShowFeedbackChips(false);
      setSelectedReasons([]);
    }
  };

  const handleChipSelect = (chipId: string) => {
    setSelectedReasons(prev => {
      const newReasons = prev.includes(chipId)
        ? prev.filter(id => id !== chipId)
        : [...prev, chipId];
      
      onFeedback(message.id, 'disliked', newReasons);
      return newReasons;
    });
  };

  // Get message bubble style based on sender
  const getMessageStyle = () => {
    if (isUser) {
      return [styles.messageContainer, styles.userMessage];
    }
    if (message.sender === 'ai_astrologer') {
      return [styles.messageContainer, styles.aiMessage];
    }
    if (message.sender === 'human_astrologer') {
      return [styles.messageContainer, styles.humanMessage];
    }
    return [styles.messageContainer, styles.systemMessage];
  };

  // Get text style based on sender
  const getTextStyle = () => {
    if (isUser) {
      return [styles.messageText, styles.userMessageText];
    }
    if (message.sender === 'system') {
      return [styles.messageText, styles.systemMessageText];
    }
    return styles.messageText;
  };

  // Get timestamp style based on sender
  const getTimestampStyle = () => {
    if (isUser) {
      return [styles.timestamp, styles.userTimestamp];
    }
    return styles.timestamp;
  };

  return (
    <View style={styles.container}>
      {/* Reply badge if this message is a reply */}
      {message.replyTo && (
        <View style={[
          styles.replyBadge,
          isUser ? styles.replyBadgeRight : styles.replyBadgeLeft
        ]}>
          <Icon name="reply" size={12} color={COLORS.textLight} />
          <Text style={styles.replyBadgeText}>Replying to a message</Text>
        </View>
      )}

      <GestureDetector gesture={composedGestures}>
        <Animated.View
          ref={messageRef}
          style={[
            ...getMessageStyle(),
            animatedStyle,
          ]}
        >
          {/* Reply icon that appears on swipe */}
          <Animated.View style={[
            styles.replyIcon,
            isUser ? styles.replyIconRight : styles.replyIconLeft,
            replyIndicatorStyle
          ]}>
            <Icon name="reply" size={20} color={COLORS.primary} />
          </Animated.View>

          {/* Message text */}
          <Text style={getTextStyle()}>
            {message.text}
          </Text>

          {/* Timestamp */}
          <Text style={getTimestampStyle()}>
            {new Date(message.timestamp).toLocaleTimeString([], { 
              hour: '2-digit', 
              minute: '2-digit' 
            })}
          </Text>

          {/* Reaction emoji if present */}
          {message.reaction && (
            <View style={[
              styles.reactionContainer,
              isUser ? styles.reactionContainerRight : styles.reactionContainerLeft
            ]}>
              <Text style={styles.reactionText}>{message.reaction}</Text>
            </View>
          )}
        </Animated.View>
      </GestureDetector>

      {/* AI Feedback buttons */}
      {isAIMessage && (
        <View style={[
          styles.feedbackContainer,
          isUser ? styles.feedbackContainerRight : styles.feedbackContainerLeft
        ]}>
          <TouchableOpacity
            onPress={() => handleFeedback('liked')}
            style={[
              styles.feedbackButton,
              message.feedbackType === 'liked' && styles.feedbackButtonActive,
            ]}
          >
            <Icon
              name="thumb-up"
              size={18}
              color={message.feedbackType === 'liked' ? COLORS.primary : COLORS.textLight}
            />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => handleFeedback('disliked')}
            style={[
              styles.feedbackButton,
              message.feedbackType === 'disliked' && styles.feedbackButtonActive,
            ]}
          >
            <Icon
              name="thumb-down"
              size={18}
              color={message.feedbackType === 'disliked' ? COLORS.primary : COLORS.textLight}
            />
          </TouchableOpacity>
        </View>
      )}

      {/* Feedback chips for dislike */}
      {showFeedbackChips && message.feedbackType === 'disliked' && (
        <View style={[
          styles.chipsContainer,
          isUser ? styles.chipsContainerRight : styles.chipsContainerLeft
        ]}>
          <FeedbackChips
            onSelectChip={handleChipSelect}
            selectedChips={selectedReasons}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 4,
    width: '100%',
  },
  messageContainer: {
    maxWidth: '80%',
    padding: 12,
    borderRadius: 16,
    marginVertical: 4,
    position: 'relative',
  },
  userMessage: {
    backgroundColor: COLORS.userMessage,
    alignSelf: 'flex-end',
    borderBottomRightRadius: 4,
  },
  aiMessage: {
    backgroundColor: COLORS.aiMessage,
    alignSelf: 'flex-start',
    borderBottomLeftRadius: 4,
  },
  humanMessage: {
    backgroundColor: COLORS.humanMessage,
    alignSelf: 'flex-start',
    borderBottomLeftRadius: 4,
  },
  systemMessage: {
    backgroundColor: COLORS.systemMessage,
    alignSelf: 'center',
    maxWidth: '90%',
    borderRadius: 20,
  },
  messageText: {
    fontSize: 16,
    color: COLORS.text,
    marginBottom: 4,
  },
  userMessageText: {
    color: '#FFFFFF',
  },
  systemMessageText: {
    fontStyle: 'italic',
    fontSize: 14,
    textAlign: 'center',
  },
  timestamp: {
    fontSize: 10,
    color: COLORS.textLight,
    alignSelf: 'flex-end',
  },
  userTimestamp: {
    color: 'rgba(255, 255, 255, 0.7)',
  },
  replyIcon: {
    position: 'absolute',
    top: '50%',
    marginTop: -10,
  },
  replyIconLeft: {
    right: -30,
  },
  replyIconRight: {
    left: -30,
  },
  replyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    maxWidth: '80%',
  },
  replyBadgeLeft: {
    marginLeft: 8,
  },
  replyBadgeRight: {
    marginRight: 8,
    alignSelf: 'flex-end',
  },
  replyBadgeText: {
    fontSize: 10,
    color: COLORS.textLight,
    marginLeft: 4,
  },
  reactionContainer: {
    position: 'absolute',
    bottom: -10,
    backgroundColor: COLORS.background,
    borderRadius: 12,
    padding: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
    elevation: 2,
  },
  reactionContainerLeft: {
    right: 0,
  },
  reactionContainerRight: {
    left: 0,
  },
  reactionText: {
    fontSize: 12,
  },
  feedbackContainer: {
    flexDirection: 'row',
    marginTop: 4,
    maxWidth: '80%',
  },
  feedbackContainerLeft: {
    marginLeft: 8,
  },
  feedbackContainerRight: {
    marginRight: 8,
    alignSelf: 'flex-end',
  },
  feedbackButton: {
    padding: 4,
    marginRight: 8,
    borderRadius: 4,
  },
  feedbackButtonActive: {
    backgroundColor: 'rgba(107, 78, 255, 0.1)',
  },
  chipsContainer: {
    maxWidth: '80%',
    marginTop: 4,
  },
  chipsContainerLeft: {
    marginLeft: 8,
  },
  chipsContainerRight: {
    marginRight: 8,
    alignSelf: 'flex-end',
  },
});

export default React.memo(ChatMessage);