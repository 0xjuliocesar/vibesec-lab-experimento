import { Server as SocketIOServer } from 'socket.io';
import { MessageService } from '../services/message.service';

const messageService = new MessageService();
const userSockets = new Map<string, string>();

export const setupSocketIO = (io: SocketIOServer) => {
  io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    socket.on('user_online', (userId: string) => {
      userSockets.set(userId, socket.id);
      socket.join(`user_${userId}`);
    });

    socket.on('send_message', async (data) => {
      const { senderId, receiverId, adId, content } = data;

      try {
        const message = await messageService.sendMessage(
          senderId,
          receiverId,
          adId,
          content,
        );

        io.to(`user_${receiverId}`).emit('new_message', message);
        io.to(`user_${senderId}`).emit('message_sent', message);
      } catch (error) {
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    socket.on('typing', (data) => {
      const { receiverId, senderId } = data;
      io.to(`user_${receiverId}`).emit('user_typing', { senderId });
    });

    socket.on('stop_typing', (data) => {
      const { receiverId, senderId } = data;
      io.to(`user_${receiverId}`).emit('user_stop_typing', { senderId });
    });

    socket.on('disconnect', () => {
      userSockets.forEach((socketId, userId) => {
        if (socketId === socket.id) {
          userSockets.delete(userId);
        }
      });
      console.log('User disconnected:', socket.id);
    });
  });
};
