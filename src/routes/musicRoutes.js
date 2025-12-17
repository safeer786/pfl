import express from 'express';
import {
  createMusic,
  getAllMusic,
  deleteMusic
} from '../controllers/musicController.js';
import adminAuth from '../middlewares/auth.js';


const router = express.Router();

router.post('/create',adminAuth, createMusic);
router.get('/get', getAllMusic);
router.delete('/:id', adminAuth, deleteMusic);

export default router;