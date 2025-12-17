import express from 'express';
import {
  loginAdmin,
  forgotPassword,
  resetPassword,
  getAllUsers,
  getUsersByCategoryForAdmin,
  getUsersByActivityStatus,
  getPrivacyPolicy,
  updatePrivacyPolicy,
  getTerms,
  updateTerms,
  logoutAdmin,
  getUserById,
  deleteUser,
  getNewSignups,
} from '../controllers/adminController.js';
import {
  getUserEngagement,
  getMatchesByCategory,
  getUserEngagementDetails,
  getMatchesByUserId,
} from '../controllers/swipeController.js';
import adminAuth from '../middlewares/auth.js';

const router = express.Router();

router.post('/login', loginAdmin);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/logout', logoutAdmin);

router.get('/getPrivicy', adminAuth, getPrivacyPolicy);
router.put('/updatePrivacy', adminAuth, updatePrivacyPolicy);
router.get('/getTerms', adminAuth, getTerms);
router.put('/updateTerm', adminAuth, updateTerms);

router.get('/matches', adminAuth, getMatchesByCategory);
router.get('/matches/:userId', adminAuth, getMatchesByUserId);
router.get('/engagement', adminAuth, getUserEngagement);
router.get('/engagement/:userId', adminAuth, getUserEngagementDetails);
router.get('/newSignup', adminAuth, getNewSignups);

router.get('/users', adminAuth, getAllUsers);
router.get('/users/:id', adminAuth, getUserById);
router.delete('/users/:id', adminAuth, deleteUser);
router.get('/category/:category', adminAuth, getUsersByCategoryForAdmin);
router.get('/status/:status', adminAuth, getUsersByActivityStatus);

export default router;
