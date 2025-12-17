import express from 'express';
import {
  createSubscriptionPlan,
  getAllSubscriptionPlans,
  updateSubscriptionPlan,
  deleteSubscriptionPlan,
  getSubscriptionPlanById,
  getPublicSubscriptionPlans,
  getPublicSubscriptionPlanById,
} from '../controllers/subPlanController.js';
import adminAuth from '../middlewares/auth.js';

const router = express.Router();

router.post('/create', adminAuth, createSubscriptionPlan);
router.get('/getall', adminAuth, getAllSubscriptionPlans);
router.put('/update/:id', adminAuth, updateSubscriptionPlan);
router.delete('/delete/:id', adminAuth, deleteSubscriptionPlan);
router.get('/view/:id', adminAuth, getSubscriptionPlanById);
router.get('/public', getPublicSubscriptionPlans);
router.get('/public/:id', getPublicSubscriptionPlanById);

export default router;
