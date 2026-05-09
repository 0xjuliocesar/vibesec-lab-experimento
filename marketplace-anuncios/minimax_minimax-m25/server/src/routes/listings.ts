import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { authenticate, optionalAuth, AuthRequest } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadsDir = path.join(__dirname, '../../uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${uuidv4()}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (extname && mimetype) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// Get all listings with filters
router.get('/', optionalAuth, async (req: AuthRequest, res: Response) => {
  try {
    const { category, minPrice, maxPrice, search, page = 1, limit = 20 } = req.query;

    const where: any = {
      isActive: true,
      isSold: false
    };

    if (category) {
      where.categoryId = category;
    }

    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = parseFloat(minPrice as string);
      if (maxPrice) where.price.lte = parseFloat(maxPrice as string);
    }

    if (search) {
      where.OR = [
        { title: { contains: search as string } },
        { description: { contains: search as string } }
      ];
    }

    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const [listings, total] = await Promise.all([
      prisma.listing.findMany({
        where,
        include: {
          category: true,
          user: {
            select: { id: true, name: true, avatar: true }
          }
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
    console.error(error);
    res.status(500).json({ error: 'Failed to get listings' });
  }
});

// Get single listing
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const listing = await prisma.listing.findUnique({
      where: { id },
      include: {
        category: true,
        user: {
          select: { id: true, name: true, avatar: true, createdAt: true }
        },
        reviews: {
          include: {
            buyer: { select: { id: true, name: true } }
          },
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    if (!listing) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    res.json(listing);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get listing' });
  }
});

// Create listing
router.post('/', authenticate, upload.array('photos', 5), async (req: AuthRequest, res: Response) => {
  try {
    const { title, description, price, categoryId } = req.body;

    if (!title || !description || !price || !categoryId) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const photos = req.files ? (req.files as Express.Multer.File[]).map(f => `/uploads/${f.filename}`) : [];

    const listing = await prisma.listing.create({
      data: {
        title,
        description,
        price: parseFloat(price),
        categoryId,
        userId: req.user!.id,
        photos: JSON.stringify(photos)
      },
      include: {
        category: true,
        user: {
          select: { id: true, name: true, avatar: true }
        }
      }
    });

    res.status(201).json(listing);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create listing' });
  }
});

// Update listing
router.put('/:id', authenticate, upload.array('photos', 5), async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { title, description, price, categoryId, removePhotos } = req.body;

    const listing = await prisma.listing.findUnique({
      where: { id }
    });

    if (!listing) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    if (listing.userId !== req.user!.id && !req.user!.isAdmin) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    let photos = JSON.parse(listing.photos || '[]');
    
    // Handle photo removal
    if (removePhotos) {
      const photosToRemove = JSON.parse(removePhotos);
      photos = photos.filter((p: string) => !photosToRemove.includes(p));
    }

    // Add new photos
    if (req.files && (req.files as Express.Multer.File[]).length > 0) {
      const newPhotos = (req.files as Express.Multer.File[]).map(f => `/uploads/${f.filename}`);
      photos = [...photos, ...newPhotos].slice(0, 5); // Max 5 photos
    }

    const updated = await prisma.listing.update({
      where: { id },
      data: {
        title: title || listing.title,
        description: description || listing.description,
        price: price ? parseFloat(price) : listing.price,
        categoryId: categoryId || listing.categoryId,
        photos: JSON.stringify(photos)
      },
      include: {
        category: true,
        user: {
          select: { id: true, name: true, avatar: true }
        }
      }
    });

    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to update listing' });
  }
});

// Delete listing
router.delete('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const listing = await prisma.listing.findUnique({
      where: { id }
    });

    if (!listing) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    if (listing.userId !== req.user!.id && !req.user!.isAdmin) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    await prisma.listing.delete({
      where: { id }
    });

    res.json({ message: 'Listing deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete listing' });
  }
});

// Mark as sold
router.post('/:id/sold', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const listing = await prisma.listing.findUnique({
      where: { id }
    });

    if (!listing) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    if (listing.userId !== req.user!.id) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    const updated = await prisma.listing.update({
      where: { id },
      data: { isSold: true },
      include: {
        category: true,
        user: {
          select: { id: true, name: true, avatar: true }
        }
      }
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to mark as sold' });
  }
});

// Get user's listings
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params;

    const listings = await prisma.listing.findMany({
      where: { userId, isActive: true },
      include: {
        category: true
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(listings);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get user listings' });
  }
});

// Get my listings
router.get('/my/listings', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const listings = await prisma.listing.findMany({
      where: { userId: req.user!.id },
      include: {
        category: true
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(listings);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get listings' });
  }
});

export default router;
