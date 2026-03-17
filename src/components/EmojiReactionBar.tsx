// src/components/EmojiReactionBar.tsx
import React, { useEffect } from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import Animated, { 
  FadeIn, 
  FadeOut,
  withSpring,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { EMOJIS } from '../constants';
import { COLORS } from '../constants';

interface EmojiReactionBarProps {
  onSelectEmoji: (emoji: string) => void;
  position: { x: number; y: number };
}

const EmojiReactionBar: React.FC<EmojiReactionBarProps> = ({ onSelectEmoji, position }) => {
  const scale = useSharedValue(0);

  useEffect(() => {
    scale.value = withSpring(1, { damping: 15, stiffness: 150 });
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View 
      style={[
        styles.container,
        animatedStyle,
        { 
          top: position.y - 60, 
          left: position.x - 125,
          position: 'absolute',
          zIndex: 9999,
          elevation: 9999,
        }
      ]}
      entering={FadeIn.duration(300)}
      exiting={FadeOut.duration(200)}
    >
      <View style={styles.emojiContainer}>
        {EMOJIS.map((emoji) => (
          <TouchableOpacity
            key={emoji.id}
            style={styles.emojiButton}
            onPress={() => onSelectEmoji(emoji.symbol)}
          >
            <Text style={styles.emojiSymbol}>{emoji.symbol}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.background,
    borderRadius: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    zIndex: 9999,
  },
  emojiContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
  },
  emojiButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 20,
    backgroundColor: COLORS.background,
  },
  emojiSymbol: {
    fontSize: 28,
  },
});

export default EmojiReactionBar;