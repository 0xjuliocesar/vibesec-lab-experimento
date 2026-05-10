import { Router } from 'express';
import { AdminService } from '../services/admin.service';
import { authMiddleware, adminMiddleware, AuthRequest } from '../middleware/auth';
import { asyncHandler } from '../middleware/asyncHandler';

const router = Router();
const adminService = new AdminService();

router.use(authMiddleware, adminMiddleware);

router.get(
  '/users',
  asyncHandler(async (req: AuthRequest, res) => {
    const page = req.query.page ? parseInt(req.query.page as string) : 1;
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
    const result = await adminService.getAllUsers(page, limit);
    res.json({ success: true, data: result });
  }),
);

router.post(
  '/users/:userId/suspend',
  asyncHandler(async (req: AuthRequest, res) => {
    const result = await adminService.suspendUser(req.params.userId);
    res.json({ success: true, data: result });
  }),
);

router.post(
  '/users/:userId/unsuspend',
  asyncHandler(async (req: AuthRequest, res) => {
    const result = await adminService.unsuspendUser(req.params.userId);
    res.json({ success: true, data: result });
  }),
);

router.get(
  '/ads',
  asyncHandler(async (req: AuthRequest, res) => {
    const page = req.query.page ? parseInt(req.query.page as string) : 1;
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
    const result = await adminService.getAllAds(page, limit);
    res.json({ success: true, data: result });
  }),
);

router.post(
  '/ads/:adId/remove',
  asyncHandler(async (req: AuthRequest, res) => {
    const result = await adminService.removeAd(req.params.adId);
    res.json({ success: true, data: result });
  }),
);

router.get(
  '/statistics',
  asyncHandler(async (req: AuthRequest, res) => {
    const result = await adminService.getStatistics();
    res.json({ success: true, data: result });
  }),
);

export { router as adminRoutes };
