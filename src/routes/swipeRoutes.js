import express from 'express';
import {
  swipeUser,
  getUsersWhoLikedMe,
  getUsersILiked,
  unmatchUser,
  rewindSwipe,
  clearAllLikes,
  clearAllMatches
} from '../controllers/swipeController.js';

import { userAuth } from '../middlewares/userAuth.js';
const router = express.Router();

router.post('/swipe', userAuth, swipeUser);
router.get('/liked-me', userAuth, getUsersWhoLikedMe);
router.get('/i-liked', userAuth, getUsersILiked);
router.post('/unmatch', userAuth, unmatchUser);
router.post('/rewind', userAuth, rewindSwipe);

router.delete('/clear-likes', clearAllLikes);
router.delete('/clear-matches', clearAllMatches);

export default router;
