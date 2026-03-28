const cloudinary = require('../config/cloudinary');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

// ─── Shared config ────────────────────────────────────────────────────────────
const FILE_SIZE_LIMIT = 5 * 1024 * 1024; // 5 MB

const allowedFormats = ['jpg', 'jpeg', 'png', 'webp'];

const transformation = [
  { width: 800, height: 600, crop: 'limit', quality: 'auto' },
];

const generatePublicId = () =>
  Date.now() + '-' + Math.round(Math.random() * 1e9);

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed'), false);
  }
};

// ─── Vendor Shop Photo Storage ────────────────────────────────────────────────
const shopStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'vendorconnect/shops',
    allowed_formats: allowedFormats,
    transformation,
    public_id: generatePublicId,
  },
});

const uploadShopPhoto = multer({
  storage: shopStorage,
  limits: { fileSize: FILE_SIZE_LIMIT },
  fileFilter,
}).single('photo');

// ─── Menu Item Photo Storage ──────────────────────────────────────────────────
const menuStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'vendorconnect/menu',
    allowed_formats: allowedFormats,
    transformation,
    public_id: generatePublicId,
  },
});

const uploadMenuPhoto = multer({
  storage: menuStorage,
  limits: { fileSize: FILE_SIZE_LIMIT },
  fileFilter,
}).single('photo');

// ─── Multer Error Handler (use as Express error middleware) ───────────────────
const multerErrorHandler = (err, req, res, next) => {
  if (err && err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      success: false,
      error: 'File too large. Maximum size is 5MB.',
    });
  }
  if (err && err.message === 'Only image files are allowed') {
    return res.status(400).json({
      success: false,
      error: 'Only image files (jpg, jpeg, png, webp) are allowed.',
    });
  }
  next(err);
};

module.exports = { uploadShopPhoto, uploadMenuPhoto, multerErrorHandler };
