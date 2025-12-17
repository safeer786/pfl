import express from 'express';
import {banUser,unBan,banHistory,viewAllBannedUsers} from '../controllers/banController.js';
import adminAuth from '../middlewares/auth.js';

const router = express.Router();
router.get('/all', adminAuth, viewAllBannedUsers);
router.post('/ban-user', adminAuth, banUser);
router.post('/unBan-user',adminAuth,unBan);
router.get('/history/:userId',adminAuth,banHistory);
export default router;