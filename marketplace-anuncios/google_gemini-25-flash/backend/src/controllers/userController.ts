import { Request, Response } from 'express';
import User from '../models/User';
import bcrypt from 'bcryptjs';
import { AuthenticatedRequest } from '../middleware/authMiddleware';

export const getUserProfile = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = await User.findById(req.user?.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error: any) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
};

export const updateProfile = async (req: AuthenticatedRequest, res: Response) => {
  const { name, email } = req.body;

  try {
    const user = await User.findById(req.user?.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.name = name || user.name;
    if (email && email !== user.email) {
      const existingUser = await User.findOne({ email });
      if (existingUser && String(existingUser._id) !== String(user._id)) {
        return res.status(400).json({ message: 'Email already in use' });
      }
      user.email = email;
      user.isVerified = false; // Re-verify email if changed
      // TODO: Send new verification email
    }

    await user.save();
    res.json({ message: 'Profile updated successfully', user: { id: user.id, name: user.name, email: user.email } });
  } catch (error: any) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
};

export const changePassword = async (req: AuthenticatedRequest, res: Response) => {
  const { currentPassword, newPassword } = req.body;

  try {
    const user = await User.findById(req.user?.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ message: 'Incorrect current password' });
    }

    user.password = newPassword;
    await user.save();

    res.json({ message: 'Password updated successfully' });
  } catch (error: any) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
};
