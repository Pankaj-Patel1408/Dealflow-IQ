import { Router } from 'express';
import { protect, requireSales } from '../middleware/auth.js';
import { getStats } from '../controllers/dashboardController.js';

const router = Router();

router.get('/stats', protect, requireSales, getStats);

export default router;
