import multer from 'multer';

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let uploadPath = 'uploads/';

    if (file.fieldname === 'interestImage') uploadPath = 'uploads/Interests/';
    else if (file.fieldname === 'petImage') uploadPath = 'uploads/pets/';
    else if (file.fieldname === 'sportImage') uploadPath = 'uploads/sports/';
    else if (file.fieldname === 'questionImage')
      uploadPath = 'uploads/loveQuestions/';

    cb(null, uploadPath);
  },

  filename: (req, file, cb) => {
    const uniqueFilename = `${Date.now()}-${file.originalname.replace(
      /\s+/g,
      '_'
    )}`;
    const baseUrl = 'http://13.59.115.18/uploads';

    let category = '';
    if (file.fieldname === 'interestImage') category = 'Interests';
    else if (file.fieldname === 'petImage') category = 'pets';
    else if (file.fieldname === 'sportImage') category = 'sports';
    else if (file.fieldname === 'questionImage') category = 'loveQuestions';

    file.uploadUrl = category
      ? `${baseUrl}/${category}/${uniqueFilename}`
      : `${baseUrl}/${uniqueFilename}`;
    cb(null, uniqueFilename);
  },
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    'image/jpeg',
    'image/png',
    'image/gif',
    'image/heic',
    'image/heif',
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new multer.MulterError(
        'LIMIT_UNEXPECTED_FILE',
        'Only image files are allowed!'
      )
    );
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024,
  },
}).fields([
  { name: 'liveImage', maxCount: 1 },
  { name: 'interestImage', maxCount: 1 },
  { name: 'petImage', maxCount: 1 },
  { name: 'sportImage', maxCount: 1 },
  { name: 'questionImage', maxCount: 5 },
  { name: 'images', maxCount: 7 },
  { name: 'video', maxCount: 1 },
  { name: 'privateImages', maxCount: 3 },
  { name: 'privateVideo', maxCount: 1 },
]);

const uploadErrorHandler = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    let errorMessage = 'Upload error';

    switch (err.code) {
      case 'LIMIT_FILE_SIZE':
        errorMessage = 'File size should not exceed 50MB.';
        break;
      case 'LIMIT_UNEXPECTED_FILE':
        errorMessage = err.message || 'Unexpected file type.';
        break;
      default:
        errorMessage = `Multer error: ${err.message}`;
    }

    return res.status(400).json({ error: errorMessage });
  } else if (err) {
    return res
      .status(500)
      .json({ error: err.message || 'Internal server error.' });
  }
  next();
};

export { upload, uploadErrorHandler };
