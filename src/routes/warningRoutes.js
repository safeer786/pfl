import express from 'express';
import {
  getUserWarnings,
  issueWarning,
  getAllWarnings,

} from '../controllers/warningController.js';
import adminAuth from '../middlewares/auth.js';
import { userAuth } from '../middlewares/userAuth.js';
const router = express.Router();

router.post('/issuewarning',adminAuth, issueWarning);
router.get('/getall/:userId', getAllWarnings);
router.get('/user/:userId', getUserWarnings);

export default router;