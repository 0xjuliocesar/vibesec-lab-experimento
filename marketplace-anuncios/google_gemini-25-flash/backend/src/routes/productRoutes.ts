import { Router } from 'express';
import { protect } from '../middleware/authMiddleware';
import { upload } from '../middleware/uploadMiddleware';
import { 
  createProduct, 
  getProducts, 
  getProductById, 
  updateProduct, 
  deleteProduct, 
  markProductAsSold, 
  getUserProducts 
} from '../controllers/productController';

const router = Router();

router.post('/', protect, upload.array('images', 5), createProduct);
router.get('/', getProducts);
router.get('/my-products', protect, getUserProducts);
router.get('/:id', getProductById);
router.put('/:id', protect, upload.array('images', 5), updateProduct);
router.delete('/:id', protect, deleteProduct);
router.patch('/:id/mark-sold', protect, markProductAsSold);

export default router;
