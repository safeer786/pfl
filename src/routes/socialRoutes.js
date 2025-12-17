import express from 'express';
import {
  connectInstagram,
  getSocialConnections,
  saveSocialConnections,
  spotifyCallback,
} from '../controllers/socialController.js';
import { userAuth } from '../middlewares/userAuth.js';

const router = express.Router();

router.get('/callback', spotifyCallback);
router.get('/connectInstagram', connectInstagram);
router.get('/get-social', userAuth, getSocialConnections);
router.post('/save-social', userAuth, saveSocialConnections);

export default router;
