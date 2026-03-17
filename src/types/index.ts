export type MessageSender = 'user' | 'ai_astrologer' | 'human_astrologer' | 'system';
export type MessageType = 'text' | 'event' | 'ai' | 'human';

export interface Message {
  id: string;
  sender: MessageSender;
  text: string;
  timestamp: number;
  type: MessageType;
  replyTo?: string;
  hasFeedback?: boolean;
  feedbackType?: 'liked' | 'disliked' | null;
  reaction?: string | null;
  feedbackReasons?: string[];
}

export interface ReplyState {
  messageId: string;
  text: string;
  sender: MessageSender;
}

export interface ChatState {
  messages: Message[];
  replyTo: ReplyState | null;
  isRatingModalVisible: boolean;
  rating: number | null;
  loading: boolean;
  error: string | null;
}

export interface Emoji {
  id: string;
  symbol: string;
  name: string;
}

export interface FeedbackChip {
  id: string;
  label: string;
  selected: boolean;
}