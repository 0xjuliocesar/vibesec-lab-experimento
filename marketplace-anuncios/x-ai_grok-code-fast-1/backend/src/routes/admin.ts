import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import Ad from '../models/Ad';

const router = express.Router();
const JWT_SECRET = 'your_jwt_secret';

const authenticateAdmin = (req: any, res: any, next: any) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'No token' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Not admin' });
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

router.get('/users', authenticateAdmin, async (req, res) => {
  const users = await User.findAll();
  res.json(users);
});

router.put('/users/:id/suspend', authenticateAdmin, async (req, res) => {
  await User.update({ isSuspended: true }, { where: { id: req.params.id } });
  res.json({ message: 'User suspended' });
});

router.delete('/ads/:id', authenticateAdmin, async (req, res) => {
  await Ad.destroy({ where: { id: req.params.id } });
  res.json({ message: 'Ad removed' });
});

export default router;