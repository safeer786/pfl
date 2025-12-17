import express from 'express';
import {
  createContent,
  updateContent,
  deleteContent,
  getAllContent,
} from '../controllers/datingtipController.js';
import adminAuth from '../middlewares/auth.js';
import { userAuth } from '../middlewares/userAuth.js';
const router = express.Router();

router.post('/create',adminAuth, createContent);
router.put('/update/:id',adminAuth, updateContent);
router.delete('/delete/:id',adminAuth, deleteContent);
router.get('/getall',adminAuth, getAllContent);
router.get('/user/getall',userAuth, getAllContent);
export default router;
