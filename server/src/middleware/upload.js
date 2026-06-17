const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('../config/cloudinary');
const AppError = require('./errorHandler');

const createStorage = (folder, allowedFormats) => {
  return new CloudinaryStorage({
    cloudinary,
    params: {
      folder: `nur-al-quran/${folder}`,
      allowed_formats: allowedFormats,
      transformation: [{ quality: 'auto', fetch_format: 'auto' }],
    },
  });
};

const imageStorage = createStorage('images', ['jpg', 'jpeg', 'png', 'gif', 'webp']);
const certificateStorage = createStorage('certificates', ['jpg', 'jpeg', 'png', 'pdf']);
const audioStorage = createStorage('audio', ['mp3', 'wav', 'aac', 'ogg', 'm4a']);

const imageUpload = multer({
  storage: imageStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(file.mimetype);
    if (extname) {
      cb(null, true);
    } else {
      cb(new AppError('Only image files (jpg, jpeg, png, gif, webp) are allowed', 400));
    }
  },
});

const certificateUpload = multer({
  storage: certificateStorage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf/;
    const extname = allowedTypes.test(file.mimetype);
    if (extname) {
      cb(null, true);
    } else {
      cb(new AppError('Only jpg, png, and pdf files are allowed for certificates', 400));
    }
  },
});

const audioUpload = multer({
  storage: audioStorage,
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /mp3|wav|aac|ogg|m4a/;
    const extname = allowedTypes.test(file.mimetype);
    if (extname) {
      cb(null, true);
    } else {
      cb(new AppError('Only audio files (mp3, wav, aac, ogg, m4a) are allowed', 400));
    }
  },
});

module.exports = { imageUpload, certificateUpload, audioUpload };
