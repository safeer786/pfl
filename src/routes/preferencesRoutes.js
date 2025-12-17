import express from 'express';
import {
  getPreferences,
  addPreferenceItem,
  updatePreferenceItem,
  deletePreferenceItem,
} from '../controllers/preferencesController.js';
import adminAuth from '../middlewares/auth.js';
import { upload, uploadErrorHandler } from '../middlewares/upload.js';

const router = express.Router();

router.get('/', adminAuth, getPreferences);
//router.post("/",adminAuth,upload, addPreferenceItem);
router.post('/addPrefrences', adminAuth, upload, addPreferenceItem);
router.post('/:type/:itemId/update', adminAuth, upload, updatePreferenceItem);
router.post('/:type/:itemId/delete', adminAuth, deletePreferenceItem);
router.use(uploadErrorHandler);
export default router;
