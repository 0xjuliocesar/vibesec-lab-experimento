import { Router } from 'express';
import { protect, authorize } from '../middleware/authMiddleware';
import { getAllUsers, suspendUser, deleteUser, getAllProducts, deleteProductByAdmin } from '../controllers/adminController';

const router = Router();

router.use(protect, authorize(['admin']));

router.get('/users', getAllUsers);
router.put('/users/:id/suspend', suspendUser);
router.delete('/users/:id', deleteUser);
router.get('/products', getAllProducts);
router.delete('/products/:id', deleteProductByAdmin);

export default router;
