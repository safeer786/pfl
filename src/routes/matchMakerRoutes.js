import express from 'express';
import { createMatchmaker,getAllMatchmakers,updateMatchmaker,deleteMatchmaker } from '../controllers/matchMakerController.js';
import adminAuth from '../middlewares/auth.js';
import { userAuth } from '../middlewares/userAuth.js';

const router = express.Router();

router.post('/create', adminAuth,createMatchmaker);
router.get('/getall',adminAuth, getAllMatchmakers);
router.put('/update/:id',adminAuth, updateMatchmaker);
router.delete('/delete/:id', adminAuth, deleteMatchmaker);

router.get('/user/getall', userAuth, getAllMatchmakers);
export default router;