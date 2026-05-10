import { Router } from 'express';
import { ReviewService } from '../services/review.service';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { asyncHandler } from '../middleware/asyncHandler';

const router = Router();
const reviewService = new ReviewService();

router.post(
  '/',
  authMiddleware,
  asyncHandler(async (req: AuthRequest, res) => {
    const { revieweeId, adId, rating, comment, reviewType } = req.body;
    const result = await reviewService.createReview(
      req.userId!,
      revieweeId,
      adId,
      rating,
      comment,
      reviewType,
    );
    res.status(201).json({ success: true, data: result });
  }),
);

router.get(
  '/user/:userId',
  asyncHandler(async (req, res) => {
    const result = await reviewService.getUserReviews(req.params.userId);
    res.json({ success: true, data: result });
  }),
);

router.get(
  '/ad/:adId',
  asyncHandler(async (req, res) => {
    const result = await reviewService.getReviewsByAd(req.params.adId);
    res.json({ success: true, data: result });
  }),
);

export { router as reviewRoutes };
