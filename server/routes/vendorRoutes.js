const router = require('express').Router();

const {
  getAllVendors,
  getVendorById,
  updateVendorProfile,
  uploadShopPhoto,
} = require('../controllers/vendorController');

const { getMenuByVendor } = require('../controllers/menuController');
const { getReviewsByVendor, submitReview } = require('../controllers/reviewController');

const { protectRoute } = require('../middleware/auth');
const { uploadShopPhoto: uploadShopPhotoMiddleware } = require('../middleware/upload');

// ─── Public Routes ────────────────────────────────────────────────────────────
// GET /api/vendors
router.get('/', getAllVendors);

// ─── Protected Routes ─────────────────────────────────────────────────────────
// NOTE: Static routes (/profile, /profile/photo) MUST come before /:id
// to prevent Express from matching 'profile' as an :id parameter.

// PUT /api/vendors/profile
router.put('/profile', protectRoute, updateVendorProfile);

// POST /api/vendors/profile/photo
router.post(
  '/profile/photo',
  protectRoute,
  (req, res, next) => {
    uploadShopPhotoMiddleware(req, res, (err) => {
      if (err && err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ success: false, error: 'File too large. Maximum size is 5MB.' });
      }
      if (err) {
        return res.status(400).json({ success: false, error: err.message });
      }
      next();
    });
  },
  uploadShopPhoto
);

// ─── Public Nested Routes (sub-resources of /:vendorId) ─────────────────────
// IMPORTANT: these MUST come before the bare /:id GET to avoid Express
// treating 'menu' or 'reviews' as a MongoDB ObjectId.

// GET  /api/vendors/:vendorId/menu
router.get('/:vendorId/menu', getMenuByVendor);

// GET  /api/vendors/:vendorId/reviews
router.get('/:vendorId/reviews', getReviewsByVendor);

// POST /api/vendors/:vendorId/reviews
router.post('/:vendorId/reviews', submitReview);

// GET /api/vendors/:id  — bare vendor detail, must be LAST
router.get('/:id', getVendorById);

// ─── Nested Router Mounts ──────────────────────────────────────────────────
const menuRoutes = require('./menuRoutes');
router.use('/:vendorId/menu', menuRoutes);

module.exports = router;
