import { Router } from 'express';
import { UserService } from '../services/user.service';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { asyncHandler } from '../middleware/asyncHandler';

const router = Router();
const userService = new UserService();

router.get(
  '/profile',
  authMiddleware,
  asyncHandler(async (req: AuthRequest, res) => {
    const result = await userService.getUserProfile(req.userId!);
    res.json({ success: true, data: result });
  }),
);

router.put(
  '/profile',
  authMiddleware,
  asyncHandler(async (req: AuthRequest, res) => {
    const result = await userService.updateProfile(req.userId!, req.body);
    res.json({ success: true, data: result });
  }),
);

router.post(
  '/change-password',
  authMiddleware,
  asyncHandler(async (req: AuthRequest, res) => {
    const { currentPassword, newPassword } = req.body;
    const result = await userService.changePassword(
      req.userId!,
      currentPassword,
      newPassword,
    );
    res.json({ success: true, data: result });
  }),
);

router.get(
  '/:userId',
  asyncHandler(async (req, res) => {
    const result = await userService.getUserPublicProfile(req.params.userId);
    res.json({ success: true, data: result });
  }),
);

export { router as userRoutes };
