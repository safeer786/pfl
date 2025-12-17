import express from 'express';
import { userAuth } from '../middlewares/userAuth.js';
import {
  getNotifications,
  markNotificationAsRead,
} from '../controllers/notificationController.js';

const router = express.Router();

router.get('/', userAuth, getNotifications);
router.post('/:id/read', userAuth, markNotificationAsRead);

export default router;
