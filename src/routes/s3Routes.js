import express from 'express';
import { generatePresignedUrl } from '../controllers/s3Controller.js';

const router = express.Router();

router.post('/generate-presigned-url', generatePresignedUrl);

export default router;
