import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, requireAdmin, AuthRequest } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// All admin routes require authentication and admin role
router.use(authenticate);
router.use(requireAdmin);

// Get all users
router.get('/users', async (req: AuthRequest, res: Response) => {
  try {
    const { page = 1, limit = 20, search } = req.query;

    const where: any = {};
    
    if (search) {
      where.OR = [
        { email: { contains: search as string } },
        { name: { contains: search as string } }
      ];
    }

    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          email: true,
          name: true,
          phone: true,
          avatar: true,
          isAdmin: true,
          isActive: true,
          emailVerified: true,
          createdAt: true,
          _count: {
            select: { listings: true }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: parseInt(limit as string)
      }),
      prisma.user.count({ where })
    ]);

    res.json({
      users,
      pagination: {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        total,
        pages: Math.ceil(total / parseInt(limit as string))
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get users' });
  }
});

// Suspend/activate user
router.patch('/users/:id/suspend', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    if (req.user!.id === id) {
      return res.status(400).json({ error: 'Cannot suspend yourself' });
    }

    const user = await prisma.user.findUnique({
      where: { id }
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (user.isAdmin) {
      return res.status(400).json({ error: 'Cannot suspend admin' });
    }

    const updated = await prisma.user.update({
      where: { id },
      data: { isActive },
      select: {
        id: true,
        email: true,
        name: true,
        isActive: true
      }
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update user status' });
  }
});

// Get all listings (including inactive)
router.get('/listings', async (req: AuthRequest, res: Response) => {
  try {
    const { page = 1, limit = 20, search, isSold } = req.query;

    const where: any = {};
    
    if (search) {
      where.OR = [
        { title: { contains: search as string } },
        { description: { contains: search as string } }
      ];
    }

    if (isSold !== undefined) {
      where.isSold = isSold === 'true';
    }

    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const [listings, total] = await Promise.all([
      prisma.listing.findMany({
        where,
        include: {
          category: true,
          user: { select: { id: true, name: true, email: true } }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: parseInt(limit as string)
      }),
      prisma.listing.count({ where })
    ]);

    res.json({
      listings,
      pagination: {
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        total,
        pages: Math.ceil(total / parseInt(limit as string))
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get listings' });
  }
});

// Remove listing (admin)
router.delete('/listings/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const listing = await prisma.listing.findUnique({
      where: { id }
    });

    if (!listing) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    await prisma.listing.delete({
      where: { id }
    });

    res.json({ message: 'Listing removed successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to remove listing' });
  }
});

// Get dashboard stats
router.get('/stats', async (req: AuthRequest, res: Response) => {
  try {
    const [totalUsers, activeUsers, totalListings, soldListings, activeListings] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { isActive: true } }),
      prisma.listing.count(),
      prisma.listing.count({ where: { isSold: true } }),
      prisma.listing.count({ where: { isActive: true, isSold: false } })
    ]);

    res.json({
      totalUsers,
      activeUsers,
      totalListings,
      soldListings,
      activeListings
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get stats' });
  }
});

export default router;
