import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User';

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

router.get('/profile', authenticate, async (req, res) => {
  const user = await User.findByPk(req.user.id);
  res.json(user);
});

router.put('/profile', authenticate, async (req, res) => {
  const { name, email } = req.body;
  await User.update({ name, email }, { where: { id: req.user.id } });
  res.json({ message: 'Profile updated' });
});

router.put('/change-password', authenticate, async (req, res) => {
  const { oldPassword, newPassword } = req.body;
  const user = await User.findByPk(req.user.id);
  if (!(await bcrypt.compare(oldPassword, user!.password))) {
    return res.status(400).json({ error: 'Wrong password' });
  }
  const hashedPassword = await bcrypt.hash(newPassword, 10);
  await User.update({ password: hashedPassword }, { where: { id: req.user.id } });
  res.json({ message: 'Password changed' });
});

export default router;