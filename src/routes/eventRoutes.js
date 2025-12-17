import express from 'express'
import {
  createEvents,
  getAllEvents,
  updateEvents,
  deleteEvent,
  checkExpiredEvents,
  updateExpiredEvents,
  getOnlyExpiredEvents
} from '../controllers/eventController.js';
import { userAuth } from '../middlewares/userAuth.js';
import adminAuth from '../middlewares/auth.js';
const router = express.Router()
router.post('/create-event',createEvents);
router.get('/getEvents',getAllEvents);
router.put('/updateEvent/:id', updateEvents);
router.delete('/deleteEvent/:id',deleteEvent);
router.get('/check-expired', checkExpiredEvents);
router.put('/update-expired', updateExpiredEvents);
router.get('/getOnly', getOnlyExpiredEvents);
router.get('/user/getEvents', userAuth, getAllEvents);
export default router;