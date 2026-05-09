import express from 'express';
import multer from 'multer';
import jwt from 'jsonwebtoken';
import Ad from '../models/Ad';
import User from '../models/User';
import Review from '../models/Review';

const router = express.Router();
const JWT_SECRET = 'your_jwt_secret';

const authenticate = (req: any, res: any, next: any) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'No token' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

const upload = multer({ dest: 'uploads/' });

router.post('/', authenticate, upload.array('images', 5), async (req, res) => {
  const { title, description, price, category } = req.body;
  const images = (req.files as Express.Multer.File[]).map(file => file.filename);
  const ad = await Ad.create({ title, description, price, category, images, userId: req.user.id });
  res.json(ad);
});

router.get('/', async (req, res) => {
  const { category, minPrice, maxPrice } = req.query;
  const where: any = {};
  if (category) where.category = category;
  if (minPrice) where.price = { ...where.price, [Op.gte]: minPrice };
  if (maxPrice) where.price = { ...where.price, [Op.lte]: maxPrice };
  const ads = await Ad.findAll({ where, include: User });
  res.json(ads);
});

router.put('/:id', authenticate, async (req, res) => {
  const ad = await Ad.findByPk(req.params.id);
  if (ad!.userId !== req.user.id) return res.status(403).json({ error: 'Not authorized' });
  await Ad.update(req.body, { where: { id: req.params.id } });
  res.json({ message: 'Ad updated' });
});

router.delete('/:id', authenticate, async (req, res) => {
  const ad = await Ad.findByPk(req.params.id);
  if (ad!.userId !== req.user.id) return res.status(403).json({ error: 'Not authorized' });
  await Ad.destroy({ where: { id: req.params.id } });
  res.json({ message: 'Ad deleted' });
});

router.put('/:id/sold', authenticate, async (req, res) => {
  await Ad.update({ isSold: true }, { where: { id: req.params.id } });
  res.json({ message: 'Ad marked as sold' });
});

router.post('/:id/review', authenticate, async (req, res) => {
  const { rating, comment, reviewedId } = req.body;
  await Review.create({ rating, comment, reviewerId: req.user.id, reviewedId, adId: req.params.id });
  res.json({ message: 'Review added' });
});

export default router;