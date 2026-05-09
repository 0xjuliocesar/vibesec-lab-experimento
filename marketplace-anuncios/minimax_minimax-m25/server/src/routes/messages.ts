import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// Send message
router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { listingId, content, receiverId } = req.body;

    if (!listingId || !content || !receiverId) {
      return res.status(400).json({ error: 'Listing, content and receiver are required' });
    }

    if (receiverId === req.user!.id) {
      return res.status(400).json({ error: 'Cannot send message to yourself' });
    }

    const listing = await prisma.listing.findUnique({
      where: { id: listingId }
    });

    if (!listing) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    const message = await prisma.message.create({
      data: {
        content,
        listingId,
        senderId: req.user!.id,
        receiverId
      },
      include: {
        sender: { select: { id: true, name: true, avatar: true } },
        receiver: { select: { id: true, name: true, avatar: true } },
        listing: { select: { id: true, title: true, photos: true } }
      }
    });

    res.status(201).json(message);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to send message' });
  }
});

// Get conversation with a user for a listing
router.get('/conversation/:listingId/:otherUserId', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { listingId, otherUserId } = req.params;

    const messages = await prisma.message.findMany({
      where: {
        listingId,
        OR: [
          { senderId: req.user!.id, receiverId: otherUserId },
          { senderId: otherUserId, receiverId: req.user!.id }
        ]
      },
      include: {
        sender: { select: { id: true, name: true, avatar: true } },
        listing: { select: { id: true, title: true, photos: true, price: true } }
      },
      orderBy: { createdAt: 'asc' }
    });

    // Mark messages as read
    await prisma.message.updateMany({
      where: {
        listingId,
        senderId: otherUserId,
        receiverId: req.user!.id,
        isRead: false
      },
      data: { isRead: true }
    });

    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get conversation' });
  }
});

// Get all conversations for a user
router.get('/conversations', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user!.id;

    // Get all unique conversations
    const sentMessages = await prisma.message.findMany({
      where: { senderId: userId },
      include: {
        receiver: { select: { id: true, name: true, avatar: true } },
        listing: { select: { id: true, title: true, photos: true, price: true } }
      },
      orderBy: { createdAt: 'desc' }
    });

    const receivedMessages = await prisma.message.findMany({
      where: { receiverId: userId },
      include: {
        sender: { select: { id: true, name: true, avatar: true } },
        listing: { select: { id: true, title: true, photos: true, price: true } }
      },
      orderBy: { createdAt: 'desc' }
    });

    // Group by listing and other user
    const conversationsMap = new Map();

    [...sentMessages, ...receivedMessages].forEach(msg => {
      const otherUser = msg.senderId === userId ? msg.receiver : msg.sender;
      const key = `${msg.listingId}-${otherUser.id}`;
      
      if (!conversationsMap.has(key)) {
        conversationsMap.set(key, {
          listing: msg.listing,
          otherUser,
          lastMessage: msg,
          unreadCount: msg.receiverId === userId && !msg.isRead ? 1 : 0
        });
      } else if (msg.receiverId === userId && !msg.isRead) {
        conversationsMap.get(key).unreadCount++;
      }
    });

    const conversations = Array.from(conversationsMap.values())
      .sort((a, b) => new Date(b.lastMessage.createdAt).getTime() - new Date(a.lastMessage.createdAt).getTime());

    res.json(conversations);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get conversations' });
  }
});

// Get unread count
router.get('/unread', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const count = await prisma.message.count({
      where: {
        receiverId: req.user!.id,
        isRead: false
      }
    });

    res.json({ count });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get unread count' });
  }
});

export default router;
