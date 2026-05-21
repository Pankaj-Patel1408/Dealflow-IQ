import { Router } from 'express';
import { protect, requireSales } from '../middleware/auth.js';
import { getLeads, getLead, createLead, updateLead, deleteLead, addNote } from '../controllers/leadController.js';

const router = Router();

router.use(protect, requireSales);

router.get('/', getLeads);
router.post('/', createLead);
router.get('/:id', getLead);
router.put('/:id', updateLead);
router.delete('/:id', deleteLead);
router.post('/:id/notes', addNote);

export default router;
