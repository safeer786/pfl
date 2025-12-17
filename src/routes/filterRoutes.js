import express from 'express';
import {
  getUserFilter,
  updateUserFilter,
  createFilter,
  resetUserFilter,
} from '../controllers/filterController.js';
import { userAuth } from '../middlewares/userAuth.js';

const router = express.Router();

router.get('/', userAuth, getUserFilter);

router.post('/create', userAuth, createFilter);

router.post('/update', userAuth, updateUserFilter);

router.post('/reset', userAuth, resetUserFilter);

export default router;
