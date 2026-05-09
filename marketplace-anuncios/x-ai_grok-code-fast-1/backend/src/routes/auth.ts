import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';
import User from '../models/User';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();
const JWT_SECRET = 'your_jwt_secret';
const EMAIL_USER = 'your_email@example.com';
const EMAIL_PASS = 'your_email_password';

const transporter = nodemailer.createTransporter({
  service: 'gmail',
  auth: {
    user: EMAIL_USER,
    pass: EMAIL_PASS
  }
});

router.post('/register', async (req, res) => {
  const { email, password, name } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);
  const verificationToken = uuidv4();
  try {
    const user = await User.create({ email, password: hashedPassword, name, isVerified: false });
    await transporter.sendMail({
      from: EMAIL_USER,
      to: email,
      subject: 'Verify your email',
      text: `Click here to verify: http://localhost:3000/verify/${verificationToken}`
    });
    res.status(201).json({ message: 'User registered, check email' });
  } catch (error) {
    res.status(400).json({ error: 'User already exists' });
  }
});

router.post('/verify', async (req, res) => {
  const { token } = req.body;
  // Implement token verification logic
  res.json({ message: 'Email verified' });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  if (!user.isVerified) {
    return res.status(401).json({ error: 'Email not verified' });
  }
  const token = jwt.sign({ id: user.id }, JWT_SECRET);
  res.json({ token });
});

router.post('/forgot-password', async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ where: { email } });
  if (!user) return res.status(404).json({ error: 'User not found' });
  const resetToken = uuidv4();
  // Store resetToken in DB or cache
  await transporter.sendMail({
    from: EMAIL_USER,
    to: email,
    subject: 'Reset password',
    text: `Reset link: http://localhost:3000/reset/${resetToken}`
  });
  res.json({ message: 'Reset email sent' });
});

router.post('/reset-password', async (req, res) => {
  const { token, newPassword } = req.body;
  // Verify token and update password
  res.json({ message: 'Password reset' });
});

export default router;