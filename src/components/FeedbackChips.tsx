import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import Animated, { 
  FadeIn, 
  FadeOut,
  Layout,
} from 'react-native-reanimated';
import { COLORS, FEEDBACK_CHIPS } from '../constants';

interface FeedbackChipsProps {
  onSelectChip: (chipId: string) => void;
  selectedChips: string[];
}

const FeedbackChips: React.FC<FeedbackChipsProps> = ({ onSelectChip, selectedChips }) => {
  const [chips] = useState(FEEDBACK_CHIPS);

  return (
    <Animated.View 
      style={styles.container}
      entering={FadeIn.duration(300).springify()}
      exiting={FadeOut.duration(200)}
      layout={Layout.springify()}
    >
      {chips.map((chip) => (
        <Animated.View
          key={chip.id}
          layout={Layout.springify().damping(15)}
        >
          <TouchableOpacity
            style={[
              styles.chip,
              selectedChips.includes(chip.id) && styles.chipSelected,
            ]}
            onPress={() => onSelectChip(chip.id)}
          >
            <Text style={[
              styles.chipText,
              selectedChips.includes(chip.id) && styles.chipTextSelected,
            ]}>
              {chip.label}
            </Text>
          </TouchableOpacity>
        </Animated.View>
      ))}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipText: {
    fontSize: 14,
    color: COLORS.text,
  },
  chipTextSelected: {
    color: COLORS.background,
  },
});

export default React.memo(FeedbackChips);