import { Router } from 'express';
import { protect } from '../middleware/authMiddleware';
import { getUserProfile, updateProfile, changePassword } from '../controllers/userController';

const router = Router();

router.get('/profile', protect, getUserProfile);
router.put('/profile', protect, updateProfile);
router.put('/profile/change-password', protect, changePassword);

export default router;
