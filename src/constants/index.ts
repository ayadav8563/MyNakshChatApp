import { Emoji, FeedbackChip } from '../types';

export const EMOJIS: Emoji[] = [
  { id: '1', symbol: '🙏', name: 'Namaste' },
  { id: '2', symbol: '✨', name: 'Sparkles' },
  { id: '3', symbol: '🌙', name: 'Moon' },
  { id: '4', symbol: '⭐', name: 'Star' },
  { id: '5', symbol: '🕉️', name: 'Om' },
];

export const FEEDBACK_CHIPS: FeedbackChip[] = [
  { id: 'inaccurate', label: 'Inaccurate', selected: false },
  { id: 'too_vague', label: 'Too Vague', selected: false },
  { id: 'too_long', label: 'Too Long', selected: false },
];

export const COLORS = {
  primary: '#6B4EFF',
  secondary: '#FF6B4E',
  background: '#FFFFFF',
  userMessage: '#6B4EFF',
  aiMessage: '#F0F0F0',
  humanMessage: '#E3F2FD',
  systemMessage: '#FFE0B2',
  text: '#333333',
  textLight: '#666666',
  border: '#E0E0E0',
  error: '#FF4444',
  success: '#4CAF50',
  warning: '#FFC107',
};