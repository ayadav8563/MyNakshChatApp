import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  Alert,
} from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { 
  FadeIn,
  FadeOut,
} from 'react-native-reanimated';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useAppDispatch, useAppSelector } from '../hooks/useStore';
import {
  addMessage, // Make sure to import this
  setReplyTo,
  clearReply,
  addReaction,
  setFeedback,
  showRatingModal,
  hideRatingModal,
  setRating,
} from '../store/slices/chatSlice';
import ChatMessage from '../components/ChatMessage';
import ReplyPreview from '../components/ReplyPreview';
import RatingModal from '../components/RatingModal';
import EmojiReactionBar from '../components/EmojiReactionBar';
import { COLORS } from '../constants';
import { Message } from '../types';

const ChatScreen = () => {
  const dispatch = useAppDispatch();
  const { messages, replyTo, isRatingModalVisible } = useAppSelector((state) => state.chat);
  const [inputText, setInputText] = useState('');
  const [showEmojiBar, setShowEmojiBar] = useState(false);
  const [emojiBarPosition, setEmojiBarPosition] = useState({ x: 0, y: 0 });
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(null);
  const flatListRef = useRef<FlatList>(null);

  const handleSwipeToReply = useCallback((messageId: string) => {
    const message = messages.find(m => m.id === messageId);
    if (message) {
      dispatch(setReplyTo({
        messageId: message.id,
        text: message.text,
        sender: message.sender,
      }));
    }
  }, [messages, dispatch]);

  const handleLongPress = useCallback((messageId: string, x: number, y: number) => {
    console.log('Long press detected:', { messageId, x, y });
    setSelectedMessageId(messageId);
    setEmojiBarPosition({ x, y });
    setShowEmojiBar(true);
  }, []);

  const handleEmojiSelect = useCallback((messageId: string, emoji: string) => {
    console.log('Emoji selected:', { messageId, emoji });
    dispatch(addReaction({ messageId, reaction: emoji }));
    setShowEmojiBar(false);
    setSelectedMessageId(null);
    setEmojiBarPosition({ x:0, y:0 });
  }, [dispatch]);

  const handleFeedback = useCallback((
    messageId: string, 
    type: 'liked' | 'disliked', 
    reasons?: string[]
  ) => {
    console.log('Feedback:', { messageId, type, reasons });
    dispatch(setFeedback({ messageId, feedbackType: type, reasons }));
  }, [dispatch]);

  const handleSendMessage = useCallback(() => {
    if (!inputText.trim()) return;

    // Create new message
    const newMessage: Message = {
      id: Date.now().toString(), // Use timestamp as ID
      sender: 'user',
      text: inputText.trim(),
      timestamp: Date.now(),
      type: 'text',
      replyTo: replyTo?.messageId,
      reaction: null,
      feedbackType: null,
      hasFeedback: false,
    };

    // Dispatch the message to Redux store
    dispatch(addMessage(newMessage));
    
    // Clear input and reply state
    setInputText('');
    dispatch(clearReply());
    
    // Scroll to bottom with a slight delay to ensure the message is rendered
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [inputText, replyTo, dispatch]);

  const handleEndChat = useCallback(() => {
    Alert.alert(
      'End Chat',
      'Are you sure you want to end this session?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'End Session', 
          style: 'destructive',
          onPress: () => dispatch(showRatingModal())
        },
      ]
    );
  }, [dispatch]);

  const handleRatingSubmit = useCallback((rating: number) => {
    dispatch(setRating(rating));
    dispatch(hideRatingModal());
    Alert.alert('Thank You!', 'Your feedback has been recorded.');
  }, [dispatch]);

  const renderMessage = useCallback(({ item }: { item: Message }) => (
    <ChatMessage
      message={item}
      isUser={item.sender === 'user'}
      onSwipeToReply={handleSwipeToReply}
      onLongPress={handleLongPress}
      onReaction={handleEmojiSelect}
      onFeedback={handleFeedback}
    />
  ), [handleSwipeToReply, handleLongPress, handleEmojiSelect, handleFeedback]);

  return (
    <GestureHandlerRootView style={styles.container}>
      <SafeAreaView style={styles.container}>
        <KeyboardAvoidingView
          style={styles.container}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
        >
          {/* Header */}
          <Animated.View 
            style={styles.header}
            entering={FadeIn.duration(300)}
            exiting={FadeOut.duration(300)}
          >
            <View style={styles.headerContent}>
              <View>
                <Text style={styles.headerTitle}>Astrologer Vikram</Text>
                <Text style={styles.headerSubtitle}>Online • Live Session</Text>
              </View>
              <TouchableOpacity onPress={handleEndChat} style={styles.endChatButton}>
                <Icon name="call-end" size={24} color={COLORS.error} />
              </TouchableOpacity>
            </View>
          </Animated.View>

          {/* Messages List */}
          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={(item) => item.id}
            renderItem={renderMessage}
            contentContainerStyle={styles.messagesList}
            onLayout={() => flatListRef.current?.scrollToEnd()}
            showsVerticalScrollIndicator={false}
          />

          {/* Reply Preview */}
          {replyTo && (
            <ReplyPreview
              replyingTo={replyTo}
              onCancel={() => dispatch(clearReply())}
            />
          )}

          {/* Input Area */}
          <Animated.View 
            style={styles.inputContainer}
            entering={FadeIn.duration(300)}
            exiting={FadeOut.duration(300)}
          >
            <TextInput
              style={styles.input}
              value={inputText}
              onChangeText={setInputText}
              placeholder="Type a message..."
              placeholderTextColor={COLORS.textLight}
              multiline
            />
            <TouchableOpacity 
              style={[styles.sendButton, !inputText.trim() && styles.sendButtonDisabled]}
              onPress={handleSendMessage}
              disabled={!inputText.trim()}
            >
              <Icon 
                name="send" 
                size={24} 
                color={inputText.trim() ? COLORS.primary : COLORS.textLight} 
              />
            </TouchableOpacity>
          </Animated.View>

          {/* Rating Modal */}
          <RatingModal
            visible={isRatingModalVisible}
            onClose={() => dispatch(hideRatingModal())}
            onSubmit={handleRatingSubmit}
          />
        </KeyboardAvoidingView>
      </SafeAreaView>

      {/* Emoji Bar - Only shown on long press */}
      <EmojiReactionBar
        visible={showEmojiBar}
        position={emojiBarPosition}
        onSelectEmoji={(emoji) => {
          if (selectedMessageId) {
            handleEmojiSelect(selectedMessageId, emoji);
          }
        }}
        onClose={() => {
          setShowEmojiBar(false);
          setSelectedMessageId(null);
        }}
      />
    </GestureHandlerRootView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    backgroundColor: COLORS.background,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingHorizontal: 16,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 3,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  headerSubtitle: {
    fontSize: 12,
    color: COLORS.success,
    marginTop: 2,
  },
  endChatButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 68, 68, 0.1)',
  },
  messagesList: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    flexGrow: 1,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: COLORS.background,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  input: {
    flex: 1,
    maxHeight: 100,
    backgroundColor: COLORS.aiMessage,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    fontSize: 16,
    color: COLORS.text,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.aiMessage,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
});

export default ChatScreen;