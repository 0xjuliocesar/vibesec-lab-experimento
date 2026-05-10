import { create } from 'zustand';

interface Message {
  id: string;
  content: string;
  senderId: string;
  receiverId: string;
  adId: string;
  isRead: boolean;
  createdAt: string;
}

interface MessageStore {
  messages: Message[];
  addMessage: (message: Message) => void;
  setMessages: (messages: Message[]) => void;
  clearMessages: () => void;
}

export const useMessageStore = create<MessageStore>((set) => ({
  messages: [],
  addMessage: (message: Message) =>
    set((state) => ({ messages: [...state.messages, message] })),
  setMessages: (messages: Message[]) => set({ messages }),
  clearMessages: () => set({ messages: [] }),
}));
