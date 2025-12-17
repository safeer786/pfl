import express from 'express';
import {
  registerUser,
  getNearbyUsers,
  getPreferences,
  logoutUser,
  refreshToken,
  getUserById,
  updateUser,
  updateProfileImage,
  getPrivacyPolicy,
  getTerms,
  updateFcmToken,
  uploadUserMedia,
  removePrompt,
  deleteSingleUserMedia,
  getUserMedia,
  loginUser,
  deleteUserSelection,
  getOtherUserById,
  updateNotificationSettings,
  updateSubscription,
  enableBiometric,
  loginBiometric,
  disableBiometric,
} from '../controllers/userController.js';
import { userAuth } from '../middlewares/userAuth.js';
import { upload, uploadErrorHandler } from '../middlewares/upload.js';
import { faceAuthentication } from '../controllers/rekognitionController.js';
import { getAllMusic } from '../controllers/musicController.js';

const router = express.Router();

router.post('/register', upload, registerUser);
router.post('/logout', logoutUser);
router.post('/login', loginUser);
router.get('/login-biometric', loginBiometric);
router.post("/enable-biometric", userAuth, enableBiometric);
router.post("/disable-biometric", userAuth, disableBiometric);
router.post('/refresh-token', refreshToken);
router.post('/update-fcm', userAuth, updateFcmToken);
router.get('/nearby-users', userAuth, getNearbyUsers);
router.get('/preferences', getPreferences);
router.get('/policy', getPrivacyPolicy);
router.get('/get-media', userAuth, getUserMedia);
router.get('/terms', getTerms);
router.get('/:userId', userAuth, getUserById);
router.get('/other/:shortlink', userAuth, getOtherUserById);
router.post('/update/:userId', userAuth, upload, updateUser);
router.post('/profile_image', userAuth, upload, updateProfileImage);
router.post('/update-media', userAuth, upload, uploadUserMedia);
router.post('/delete-media', userAuth, deleteSingleUserMedia);
router.post('/face-compare', userAuth, upload, faceAuthentication);
router.post('/remove-prompt', userAuth, removePrompt);
router.post('/delete-selection', userAuth, deleteUserSelection);
router.post('/update-notifications', userAuth, updateNotificationSettings);
router.post('/update-subscription', userAuth, updateSubscription);
router.get('/get', getAllMusic);
router.use(uploadErrorHandler);
export default router;
