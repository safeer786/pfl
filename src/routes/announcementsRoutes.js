import express from 'express';
import {
  createAnnouncement,
  getAllAnnouncements,
  updateAnnouncement,
  deleteAnnouncement
} from '../controllers/announcementController.js';
import adminAuth from '../middlewares/auth.js';
const router = express.Router();
router.post("/create",adminAuth, createAnnouncement);
router.get("/getall", getAllAnnouncements);
router.put("/update/:id",adminAuth,updateAnnouncement);
router.delete("/delete/:id",adminAuth, deleteAnnouncement);

export default router;
