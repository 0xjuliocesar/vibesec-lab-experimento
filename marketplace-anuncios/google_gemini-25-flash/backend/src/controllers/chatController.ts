import { Request, Response } from 'express';
import Chat from '../models/Chat';
import Product from '../models/Product';
import { AuthenticatedRequest } from '../middleware/authMiddleware';

export const getOrCreateChat = async (req: AuthenticatedRequest, res: Response) => {
  const { productId, sellerId } = req.body;

  try {
    if (!req.user?.id) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const buyerId = req.user.id;

    if (buyerId === sellerId) {
      return res.status(400).json({ message: 'Cannot chat with yourself' });
    }

    let chat = await Chat.findOne({
      product: productId,
      participants: { $all: [buyerId, sellerId] },
    });

    if (!chat) {
      chat = new Chat({
        product: productId,
        participants: [buyerId, sellerId],
        messages: [],
      });
      await chat.save();
    }

    await chat.populate('participants', 'name email');
    await chat.populate('product', 'title images');

    res.status(200).json(chat);
  } catch (error: any) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
};

export const getChatsForUser = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user?.id) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const chats = await Chat.find({ participants: req.user.id })
      .populate('participants', 'name email')
      .populate('product', 'title images')
      .sort({ updatedAt: -1 });

    res.status(200).json(chats);
  } catch (error: any) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
};

export const sendMessage = async (req: AuthenticatedRequest, res: Response) => {
  const { chatId } = req.params;
  const { content } = req.body;

  try {
    if (!req.user?.id) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const chat = await Chat.findById(chatId);

    if (!chat) {
      return res.status(404).json({ message: 'Chat not found' });
    }

    if (!chat.participants.includes(req.user.id)) {
      return res.status(403).json({ message: 'User not a participant in this chat' });
    }

    chat.messages.push({
      sender: req.user.id,
      content,
      timestamp: new Date(),
    });

    await chat.save();

    res.status(201).json(chat.messages[chat.messages.length - 1]);
  } catch (error: any) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
};
