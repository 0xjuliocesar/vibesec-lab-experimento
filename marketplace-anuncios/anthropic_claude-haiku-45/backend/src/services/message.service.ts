import { AppDataSource } from '../database/data-source';
import { Message } from '../entities/Message';
import { User } from '../entities/User';
import { Ad } from '../entities/Ad';
import { AppError } from '../middleware/errorHandler';
import { EmailService } from './email.service';

export class MessageService {
  private messageRepository = AppDataSource.getRepository(Message);
  private userRepository = AppDataSource.getRepository(User);
  private adRepository = AppDataSource.getRepository(Ad);
  private emailService = new EmailService();

  async sendMessage(
    senderId: string,
    receiverId: string,
    adId: string,
    content: string,
  ) {
    const sender = await this.userRepository.findOne({ where: { id: senderId } });
    const receiver = await this.userRepository.findOne({ where: { id: receiverId } });
    const ad = await this.adRepository.findOne({ where: { id: adId } });

    if (!sender || !receiver || !ad) {
      throw new AppError(404, 'Sender, receiver, or ad not found');
    }

    const message = this.messageRepository.create({
      content,
      senderId,
      receiverId,
      adId,
    });

    await this.messageRepository.save(message);

    await this.emailService.sendNewMessageNotification(
      receiver.email,
      sender.name,
      ad.title,
    );

    return message;
  }

  async getConversation(userId: string, otherUserId: string, adId: string) {
    const messages = await this.messageRepository.find({
      where: [
        { senderId: userId, receiverId: otherUserId, adId },
        { senderId: otherUserId, receiverId: userId, adId },
      ],
      relations: ['sender', 'receiver'],
      order: { createdAt: 'ASC' },
    });

    await this.messageRepository.update(
      { receiverId: userId, senderId: otherUserId, adId },
      { isRead: true },
    );

    return messages;
  }

  async getUserConversations(userId: string) {
    const messages = await this.messageRepository
      .createQueryBuilder('message')
      .where('message.senderId = :userId OR message.receiverId = :userId', {
        userId,
      })
      .leftJoinAndSelect('message.sender', 'sender')
      .leftJoinAndSelect('message.receiver', 'receiver')
      .leftJoinAndSelect('message.ad', 'ad')
      .orderBy('message.createdAt', 'DESC')
      .getMany();

    const conversationMap = new Map();

    messages.forEach((msg) => {
      const otherUserId = msg.senderId === userId ? msg.receiverId : msg.senderId;
      const key = `${adId}-${otherUserId}`;

      if (!conversationMap.has(key)) {
        conversationMap.set(key, {
          adId: msg.adId,
          ad: msg.ad,
          otherUser: msg.senderId === userId ? msg.receiver : msg.sender,
          lastMessage: msg,
          unreadCount: 0,
        });
      }

      if (msg.receiverId === userId && !msg.isRead) {
        conversationMap.get(key).unreadCount += 1;
      }
    });

    return Array.from(conversationMap.values());
  }
}
