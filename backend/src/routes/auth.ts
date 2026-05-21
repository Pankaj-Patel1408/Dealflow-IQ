import { Router } from 'express';
import { login, me, createUser, listSalesUsers } from '../controllers/authController.js';
import { protect, requireSales } from '../middleware/auth.js';

const router = Router();

router.post('/login', login);
router.get('/me', protect, me);
router.post('/users', protect, requireSales, createUser);
router.get('/users/sales', protect, requireSales, listSalesUsers);

export default router;
