import express from 'express';
import {
  createEbook,
  getAllEbooks,
  getEbookById,
  deleteEbook,
  updateEbook,
  getAllEbooksForUser,

} from '../controllers/ebookController.js';
import adminAuth from '../middlewares/auth.js';
import { userAuth } from '../middlewares/userAuth.js';
const router = express.Router();

router.post('/create', adminAuth, createEbook);
router.get('/allbooks', adminAuth, getAllEbooks);
router.put('/update/:id', adminAuth, updateEbook);
router.get('/:id', adminAuth, getEbookById);
router.delete('/delete/:id', adminAuth, deleteEbook);
router.get('/user/allbooks', userAuth, getAllEbooksForUser);


export default router;
