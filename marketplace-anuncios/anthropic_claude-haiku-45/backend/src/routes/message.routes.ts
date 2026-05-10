import { Router } from 'express';
import { MessageService } from '../services/message.service';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { asyncHandler } from '../middleware/asyncHandler';

const router = Router();
const messageService = new MessageService();

router.post(
  '/',
  authMiddleware,
  asyncHandler(async (req: AuthRequest, res) => {
    const { receiverId, adId, content } = req.body;
    const result = await messageService.sendMessage(
      req.userId!,
      receiverId,
      adId,
      content,
    );
    res.status(201).json({ success: true, data: result });
  }),
);

router.get(
  '/conversation/:otherUserId/:adId',
  authMiddleware,
  asyncHandler(async (req: AuthRequest, res) => {
    const result = await messageService.getConversation(
      req.userId!,
      req.params.otherUserId,
      req.params.adId,
    );
    res.json({ success: true, data: result });
  }),
);

router.get(
  '/',
  authMiddleware,
  asyncHandler(async (req: AuthRequest, res) => {
    const result = await messageService.getUserConversations(req.userId!);
    res.json({ success: true, data: result });
  }),
);

export { router as messageRoutes };
