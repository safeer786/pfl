import dotenv from 'dotenv';
dotenv.config();
const AWS_S3_BUCKET = process.env.AWS_BUCKET;
const AWS_S3_REGION = process.env.AWS_REGION;
const CDN_DOMAIN = process.env.CDN_DOMAIN;

const transformUrlsToCDN = (input) => {
  if (!input) return input;

  const s3UrlPattern = new RegExp(
    `https://${AWS_S3_BUCKET}.s3.${AWS_S3_REGION}.amazonaws.com`,
    'g'
  );

  const transform = (url) =>
    url?.replace(s3UrlPattern, `https://${CDN_DOMAIN}`);

  return Array.isArray(input)
    ? input.map(transform).filter(Boolean)
    : transform(input);
};

export default transformUrlsToCDN;
