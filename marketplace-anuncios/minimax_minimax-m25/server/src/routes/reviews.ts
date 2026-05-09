import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// Create review
router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { listingId, rating, comment, sellerId } = req.body;

    if (!listingId || !rating || !comment || !sellerId) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    const listing = await prisma.listing.findUnique({
      where: { id: listingId }
    });

    if (!listing) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    if (!listing.isSold) {
      return res.status(400).json({ error: 'Can only review sold listings' });
    }

    // Check if user already reviewed
    const existingReview = await prisma.review.findFirst({
      where: {
        listingId,
        buyerId: req.user!.id
      }
    });

    if (existingReview) {
      return res.status(400).json({ error: 'You already reviewed this transaction' });
    }

    const review = await prisma.review.create({
      data: {
        rating,
        comment,
        listingId,
        buyerId: req.user!.id,
        sellerId
      },
      include: {
        buyer: { select: { id: true, name: true } },
        seller: { select: { id: true, name: true } },
        listing: { select: { id: true, title: true } }
      }
    });

    res.status(201).json(review);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create review' });
  }
});

// Get reviews for a user (as seller)
router.get('/seller/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    const reviews = await prisma.review.findMany({
      where: { sellerId: userId },
      include: {
        buyer: { select: { id: true, name: true, avatar: true } },
        listing: { select: { id: true, title: true } }
      },
      orderBy: { createdAt: 'desc' }
    });

    const avgRating = reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;

    res.json({ reviews, averageRating: avgRating, totalReviews: reviews.length });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get reviews' });
  }
});

export default router;
