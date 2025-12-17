import express from 'express';
import { userAuth } from '../middlewares/userAuth.js';
import adminAuth from '../middlewares/auth.js';
import {
  reportUser,
  getReports,
  getReportsByUserId,
  ignoreReports,
  handlePostAction,
  adminUnblockAll,
} from '../controllers/reportController.js';

const router = express.Router();

router.post('/user', userAuth, reportUser);
router.get('/view-report',adminAuth, getReports);
router.get('/user-reports/:userId', adminAuth, getReportsByUserId);
router.post('/ignore/:userId', adminAuth, ignoreReports);
router.post('/post-action', adminAuth, handlePostAction);
router.post('/unblock-all', adminAuth, adminUnblockAll);  
export default router;
