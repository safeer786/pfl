import express from 'express';
import {
  createExternalLink,
  updateExternalLink,
  deleteExternalLink,
  getAllExternalLinks,
} from '../controllers/externalLinkController.js';
import adminAuth from '../middlewares/auth.js';
import { userAuth } from '../middlewares/userAuth.js';
const router = express.Router();

router.post('/create',adminAuth, createExternalLink);
router.put('/update/:id',adminAuth, updateExternalLink);
router.delete('/delete/:id',adminAuth, deleteExternalLink);
router.get('/getall', adminAuth, getAllExternalLinks);
router.get('/user/getall', userAuth, getAllExternalLinks);

export default router;
