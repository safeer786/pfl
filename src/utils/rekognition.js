import dotenv from 'dotenv';
import { RekognitionClient } from '@aws-sdk/client-rekognition';
import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';

dotenv.config();

const awsConfig = {
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
};

export const rekognitionClient = new RekognitionClient(awsConfig);
export const s3Client = new S3Client(awsConfig);

export const s3Upload = async (key, buffer, contentType = 'image/jpeg') => {
  const params = {
    Bucket: process.env.AWS_BUCKET,
    Key: key,
    Body: buffer,
    ContentType: contentType,
  };

  try {
    await s3Client.send(new PutObjectCommand(params));
    return `https://${process.env.AWS_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
  } catch (error) {
    console.error('Error uploading to S3:', error);
    throw error;
  }
};

export const s3Delete = async (key) => {
  const params = {
    Bucket: process.env.AWS_BUCKET,
    Key: key,
  };

  try {
    await s3Client.send(new DeleteObjectCommand(params));
  } catch (error) {
    console.error('Error deleting from S3:', error);
    throw error;
  }
};
