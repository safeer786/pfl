import express from 'express';
import { userAuth } from '../middlewares/userAuth.js';
import {
  blockUser,
  unblockUser,
  getBlockedUsers,
} from '../controllers/blockController.js';

const router = express.Router();

router.post('/user', userAuth, blockUser);
router.delete('/user/:blockedUserId', userAuth, unblockUser);
router.get('/users', userAuth, getBlockedUsers);

export default router;
