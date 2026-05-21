import { Router } from 'express';
import { protect, requireSales } from '../middleware/auth.js';
import {
  getDevelopers, getDeveloper, getMyProfile,
  createDeveloper, updateAvailability, updateDeveloper,
} from '../controllers/developerController.js';

const router = Router();

router.get('/me', protect, getMyProfile);
router.put('/:id/availability', protect, updateAvailability);

router.get('/', protect, requireSales, getDevelopers);
router.post('/', protect, requireSales, createDeveloper);
router.get('/:id', protect, requireSales, getDeveloper);
router.put('/:id', protect, requireSales, updateDeveloper);

export default router;
