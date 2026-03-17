// src/store/slices/chatSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ChatState, Message, ReplyState } from '../../types';
import { MOCK_MESSAGES } from '../../utils/mockData';

const initialState: ChatState = {
  messages: MOCK_MESSAGES,
  replyTo: null,
  isRatingModalVisible: false,
  rating: null,
  loading: false,
  error: null,
};

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    // Make sure this reducer exists
    addMessage: (state, action: PayloadAction<Message>) => {
      state.messages.push(action.payload);
    },
    setReplyTo: (state, action: PayloadAction<ReplyState | null>) => {
      state.replyTo = action.payload;
    },
    clearReply: (state) => {
      state.replyTo = null;
    },
    addReaction: (state, action: PayloadAction<{ messageId: string; reaction: string }>) => {
      const message = state.messages.find(m => m.id === action.payload.messageId);
      if (message) {
        message.reaction = action.payload.reaction;
      }
    },
    setFeedback: (state, action: PayloadAction<{ 
      messageId: string; 
      feedbackType: 'liked' | 'disliked' | null;
      reasons?: string[];
    }>) => {
      const message = state.messages.find(m => m.id === action.payload.messageId);
      if (message) {
        message.feedbackType = action.payload.feedbackType;
        if (action.payload.reasons) {
          message.feedbackReasons = action.payload.reasons;
        }
        message.hasFeedback = true;
      }
    },
    showRatingModal: (state) => {
      state.isRatingModalVisible = true;
    },
    hideRatingModal: (state) => {
      state.isRatingModalVisible = false;
    },
    setRating: (state, action: PayloadAction<number>) => {
      state.rating = action.payload;
    },
    resetChat: (state) => {
      state.messages = MOCK_MESSAGES;
      state.replyTo = null;
      state.isRatingModalVisible = false;
      state.rating = null;
    },
  },
});

export const {
  addMessage,
  setReplyTo,
  clearReply,
  addReaction,
  setFeedback,
  showRatingModal,
  hideRatingModal,
  setRating,
  resetChat,
} = chatSlice.actions;

export default chatSlice.reducer;