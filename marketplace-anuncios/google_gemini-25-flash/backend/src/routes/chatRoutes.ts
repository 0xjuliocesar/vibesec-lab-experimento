import { Router } from 'express';
import { protect } from '../middleware/authMiddleware';
import { getOrCreateChat, getChatsForUser, sendMessage } from '../controllers/chatController';

const router = Router();

router.post('/', protect, getOrCreateChat);
router.get('/', protect, getChatsForUser);
router.post('/:chatId/messages', protect, sendMessage);

export default router;
