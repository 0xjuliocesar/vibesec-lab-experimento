import api from './api';

export const messageService = {
  sendMessage: (receiverId: string, adId: string, content: string) =>
    api.post('/messages', { receiverId, adId, content }),

  getConversation: (otherUserId: string, adId: string) =>
    api.get(`/messages/conversation/${otherUserId}/${adId}`),

  getUserConversations: () => api.get('/messages'),
};
