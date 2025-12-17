import path from 'path';
import { promises as fs } from 'fs';
import { compareFacesS3 } from '../services/faceRekognition.js';
import User from '../models/userModel.js';
import { s3Upload, s3Delete } from '../utils/rekognition.js';

export const faceAuthentication = async (req, res) => {
  try {
    // Validate input
    if (!req.user?.images?.length || !req.files?.liveImage) {
      return res.status(400).json({
        success: false,
        message: 'At least 1 stored image is required for verification',
      });
    }

    // Process live image
    const liveImagePath = path.join(
      process.cwd(),
      'uploads',
      req.files.liveImage[0].filename
    );
    const liveImageBytes = await fs.readFile(liveImagePath);

    // Configuration
    const SIMILARITY_THRESHOLD = 80;
    const MIN_MATCHES_REQUIRED = Math.max(
      1,
      Math.floor(req.user.images.length * 0.8)
    );

    // Upload live image to S3 for comparison
    const liveImageKey = `temp/auth_${Date.now()}_${
      req.files.liveImage[0].filename
    }`;
    await s3Upload(liveImageKey, liveImageBytes);

    try {
      // Compare faces
      let matchCount = 0;
      let bestMatch = { similarity: 0, storedImageUrl: null };

      await Promise.all(
        req.user.images.map(async (storedImageUrl) => {
          try {
            const url = new URL(storedImageUrl);
            const storedImageKey = url.pathname.substring(1);

            const similarity = await compareFacesS3(
              liveImageKey,
              storedImageKey
            );

            if (similarity >= SIMILARITY_THRESHOLD) matchCount++;
            if (similarity > bestMatch.similarity) {
              bestMatch = { similarity, storedImageUrl };
            }
          } catch (error) {
            console.error(
              'Error processing stored image:',
              storedImageUrl,
              error
            );
          }
        })
      );

      const isVerified = matchCount >= MIN_MATCHES_REQUIRED;
      if (isVerified) {
        await User.findByIdAndUpdate(req.user._id, { verified: true });
      }

      return res.json({
        success: isVerified,
        message: isVerified
          ? 'Face authentication successful'
          : 'Face authentication failed',
        similarity: bestMatch.similarity,
        bestMatch,
        matchCount,
        totalImages: req.user.images.length,
        requiredMatches: MIN_MATCHES_REQUIRED,
      });
    } finally {
      // Clean up
      await Promise.all([fs.unlink(liveImagePath), s3Delete(liveImageKey)]);
    }
  } catch (error) {
    console.error('Face authentication error:', error);
    return res.status(500).json({
      success: false,
      message: 'Authentication processing failed',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};
