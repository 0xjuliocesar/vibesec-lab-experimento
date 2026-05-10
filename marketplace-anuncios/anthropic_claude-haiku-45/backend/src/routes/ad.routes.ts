import { Router } from 'express';
import { AdService } from '../services/ad.service';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { asyncHandler } from '../middleware/asyncHandler';

const router = Router();
const adService = new AdService();

router.post(
  '/',
  authMiddleware,
  asyncHandler(async (req: AuthRequest, res) => {
    const result = await adService.createAd(req.userId!, req.body);
    res.status(201).json({ success: true, data: result });
  }),
);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const result = await adService.listAds({
      categoryId: req.query.categoryId as string,
      minPrice: req.query.minPrice ? parseFloat(req.query.minPrice as string) : undefined,
      maxPrice: req.query.maxPrice ? parseFloat(req.query.maxPrice as string) : undefined,
      search: req.query.search as string,
      city: req.query.city as string,
      page: req.query.page ? parseInt(req.query.page as string) : 1,
      limit: req.query.limit ? parseInt(req.query.limit as string) : 20,
    });
    res.json({ success: true, data: result });
  }),
);

router.get(
  '/:adId',
  asyncHandler(async (req, res) => {
    await adService.incrementViews(req.params.adId);
    const result = await adService.getAdById(req.params.adId);
    res.json({ success: true, data: result });
  }),
);

router.put(
  '/:adId',
  authMiddleware,
  asyncHandler(async (req: AuthRequest, res) => {
    const result = await adService.updateAd(req.params.adId, req.userId!, req.body);
    res.json({ success: true, data: result });
  }),
);

router.delete(
  '/:adId',
  authMiddleware,
  asyncHandler(async (req: AuthRequest, res) => {
    const result = await adService.deleteAd(req.params.adId, req.userId!);
    res.json({ success: true, data: result });
  }),
);

router.get(
  '/seller/:sellerId',
  asyncHandler(async (req, res) => {
    const result = await adService.getSellerAds(req.params.sellerId);
    res.json({ success: true, data: result });
  }),
);

router.post(
  '/:adId/mark-sold',
  authMiddleware,
  asyncHandler(async (req: AuthRequest, res) => {
    const result = await adService.markAsSold(req.params.adId, req.userId!);
    res.json({ success: true, data: result });
  }),
);

export { router as adRoutes };
