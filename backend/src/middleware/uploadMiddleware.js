const multer = require('multer');

const MAX_SIZE_MB = Number(process.env.MAX_FILE_SIZE_MB) || 5;
const MAX_BYTES = MAX_SIZE_MB * 1024 * 1024;

const storage = multer.memoryStorage(); // Bounded memory storage

const fileFilter = (req, file, cb) => {
  const allowedMimeTypes = [
    'application/pdf',
    'image/jpeg',
    'image/png',
    'image/jpg'
  ];

  if (!allowedMimeTypes.includes(file.mimetype)) {
    const error = new Error('Invalid file format. Only PDF, JPG, and PNG documents are allowed.');
    error.status = 400;
    return cb(error, false);
  }

  cb(null, true);
};

const upload = multer({
  storage,
  limits: {
    fileSize: MAX_BYTES
  },
  fileFilter
});

module.exports = {
  upload
};
