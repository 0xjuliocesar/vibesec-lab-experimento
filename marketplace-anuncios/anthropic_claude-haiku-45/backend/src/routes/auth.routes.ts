import { Router } from 'express';
import { AuthService } from '../services/auth.service';
import { asyncHandler } from '../middleware/asyncHandler';

const router = Router();
const authService = new AuthService();

router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const { name, email, password } = req.body;
    const result = await authService.register(name, email, password);
    res.status(201).json({ success: true, data: result });
  }),
);

router.post(
  '/verify-email/:token',
  asyncHandler(async (req, res) => {
    const { token } = req.params;
    const result = await authService.verifyEmail(token);
    res.json({ success: true, data: result });
  }),
);

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const result = await authService.login(email, password);
    res.json({ success: true, data: result });
  }),
);

router.post(
  '/forgot-password',
  asyncHandler(async (req, res) => {
    const { email } = req.body;
    const result = await authService.requestPasswordReset(email);
    res.json({ success: true, data: result });
  }),
);

router.post(
  '/reset-password/:token',
  asyncHandler(async (req, res) => {
    const { token } = req.params;
    const { password } = req.body;
    const result = await authService.resetPassword(token, password);
    res.json({ success: true, data: result });
  }),
);

export { router as authRoutes };
