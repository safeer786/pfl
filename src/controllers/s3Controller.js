import AWS from 'aws-sdk';
import { v4 as uuidv4 } from 'uuid';
import dotenv from 'dotenv';

dotenv.config();

const s3 = new AWS.S3({
  region: process.env.AWS_REGION,
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  signatureVersion: 'v4',
});

export const generatePresignedUrl = async (req, res) => {
  try {
    const { fileType } = req.body;

    if (!fileType) {
      return res
        .status(400)
        .json({ error: 'fileType is required in request body' });
    }

    const extension = fileType.split('/')[1];
    const fileName = `${uuidv4()}.${extension}`;

    console.log('AWS bucket ', process.env.AWS_BUCKET);
    const params = {
      Bucket: process.env.AWS_BUCKET,
      Key: fileName,
      Expires: 6000,
      ContentType: fileType,
      ACL: 'public-read',
    };

    const uploadURL = await s3.getSignedUrlPromise('putObject', params);
    console.log('🚀 ~ generatePresignedUrl ~ uploadURL:', uploadURL);
    // const fileURL = `https://${process.env.AWS_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${fileName}`;
    const fileURL = `https://${process.env.CDN_DOMAIN}/${fileName}`;

    console.log('🚀 ~ generatePresignedUrl ~ fileURL:', fileURL);
    res.status(200).json({ uploadURL, fileURL });
  } catch (err) {
    console.error('Error generating pre-signed URL:', err);
    res.status(500).json({ error: 'Failed to generate pre-signed URL' });
  }
};
