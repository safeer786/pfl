import express from 'express';
import {
  createBlog,
  updateBlog,
  deleteBlog,
  getAllBlogs,
  getBlogById,
} from '../controllers/blogController.js';
import adminAuth from '../middlewares/auth.js';
import { userAuth } from '../middlewares/userAuth.js';
const router = express.Router();

router.post('/create',adminAuth, createBlog);
router.put('/update/:id',adminAuth, updateBlog);
router.delete('/:id', adminAuth,deleteBlog);
router.get('/getall',adminAuth, getAllBlogs);
router.get('/:id', adminAuth, getBlogById);
router.get('/user/getall', userAuth, getAllBlogs);
export default router;
