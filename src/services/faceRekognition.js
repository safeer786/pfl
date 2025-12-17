import { first } from 'lodash-es';
import {
  CompareFacesCommand,
  DetectFacesCommand,
} from '@aws-sdk/client-rekognition';
import { rekognitionClient } from '../utils/rekognition.js';

export const compareFaces = async (sourceImageBytes, targetImageBytes) => {
  const input = {
    SourceImage: { Bytes: sourceImageBytes },
    TargetImage: { Bytes: targetImageBytes },
    SimilarityThreshold: 70,
  };

  try {
    const command = new CompareFacesCommand(input);
    const result = await rekognitionClient.send(command);
    return first(result.FaceMatches)?.Similarity || 0;
  } catch (error) {
    if (error.name === 'InvalidParameterException') {
      return 0;
    }
    throw error;
  }
};

export const compareFacesS3 = async (sourceImageKey, targetImageKey) => {
  const input = {
    SourceImage: {
      S3Object: {
        Bucket: process.env.AWS_BUCKET,
        Name: sourceImageKey,
      },
    },
    TargetImage: {
      S3Object: {
        Bucket: process.env.AWS_BUCKET,
        Name: targetImageKey,
      },
    },
    SimilarityThreshold: 70,
  };

  try {
    const command = new CompareFacesCommand(input);
    const result = await rekognitionClient.send(command);
    return first(result.FaceMatches)?.Similarity || 0;
  } catch (error) {
    if (error.name === 'InvalidParameterException') {
      return 0;
    }
    throw error;
  }
};

export const detectFaceCoverage = async (imageBytes) => {
  const input = {
    Image: { Bytes: imageBytes },
    Attributes: ['ALL'],
  };

  try {
    const command = new DetectFacesCommand(input);
    const response = await rekognitionClient.send(command);

    if (!response.FaceDetails || response.FaceDetails.length === 0) {
      throw new Error('No face detected in the image');
    }

    const face = response.FaceDetails[0];

    const isFaceOccluded =
      face.FaceOccluded?.Value === true && face.FaceOccluded.Confidence > 90;
    const isWearingSunglasses =
      face.Sunglasses?.Value === true && face.Sunglasses.Confidence > 90;
    const isMouthClosed =
      face.MouthOpen?.Value === false && face.MouthOpen.Confidence > 90;

    const result = {
      isFaceCovered: isFaceOccluded || isWearingSunglasses || isFaceOccluded,
      occludedBySomething: isFaceOccluded,
      hasSunglasses: isWearingSunglasses,
      mouthClosed: isMouthClosed,
    };

    console.log('Final face coverage detection:', result);
    return result;
  } catch (error) {
    console.error('Face detection failed:', error);
    throw error;
  }
};
