import express from 'express';
import {
  submitSuccessStory,
  getAllSuccessStories,
  reviewSuccessStory,
  getApprovedSuccessStoriesByUser
} from '../controllers/successStoryController.js';
import { userAuth } from '../middlewares/userAuth.js';
import adminAuth  from '../middlewares/auth.js';

const router = express.Router();

// User routes
router.post('/', userAuth, submitSuccessStory);
router.get('/user/:userId', userAuth, getApprovedSuccessStoriesByUser);

// Admin routes
router.get('/', adminAuth, getAllSuccessStories);
router.post('/:id/review', adminAuth, reviewSuccessStory);

export default router;
