import express from 'express';
import {
  createFAQ,
  getAllFAQs,
  updateFAQ,
  deleteFAQ,
} from '../controllers/faqController.js';

const router = express.Router();
import adminAuth from '../middlewares/auth.js';

router.post('/create',adminAuth, createFAQ);
router.get('/getall', getAllFAQs);
router.put('/:id',adminAuth, updateFAQ);
router.delete('/:id',adminAuth, deleteFAQ);

export default router;
