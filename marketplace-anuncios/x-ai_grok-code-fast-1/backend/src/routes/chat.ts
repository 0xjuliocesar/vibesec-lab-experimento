import express from 'express';
import jwt from 'jsonwebtoken';
import Message from '../models/Message';

const router = express.Router();
const JWT_SECRET = 'your_jwt_secret';

const authenticate = (req: any, res: any, next: any) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'No token' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

router.get('/:adId', authenticate, async (req, res) => {
  const messages = await Message.findAll({
    where: { adId: req.params.adId },
    include: ['sender', 'receiver']
  });
  res.json(messages);
});

router.post('/:adId', authenticate, async (req, res) => {
  const { content, receiverId } = req.body;
  const message = await Message.create({
    content,
    senderId: req.user.id,
    receiverId,
    adId: req.params.adId
  });
  res.json(message);
});

export default router;