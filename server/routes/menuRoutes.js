const router = require('express').Router({ mergeParams: true });

const {
  addMenuItem,
  updateMenuItem,
  deleteMenuItem,
} = require('../controllers/menuController');

const { protectRoute } = require('../middleware/auth');
const { uploadMenuPhoto } = require('../middleware/upload');

// ─── Multer error wrapper ─────────────────────────────────────────────────────
// Catches multer errors (file size, invalid type) before they reach the
// controller, returning a clean JSON 400 instead of an Express crash.
const handleUpload = (req, res, next) => {
  uploadMenuPhoto(req, res, (err) => {
    if (err) {
      return res.status(400).json({ success: false, error: err.message });
    }
    next();
  });
};

// ─── Protected Routes ─────────────────────────────────────────────────────────

// POST /api/menu
router.post('/', protectRoute, handleUpload, addMenuItem);

// PUT /api/menu/:itemId
router.put('/:itemId', protectRoute, handleUpload, updateMenuItem);

// DELETE /api/menu/:itemId
router.delete('/:itemId', protectRoute, deleteMenuItem);

module.exports = router;
