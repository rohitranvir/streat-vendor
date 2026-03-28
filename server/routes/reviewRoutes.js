// mergeParams: true is required so :vendorId from the parent router
// (/api/vendors) is accessible inside these route handlers.
const router = require('express').Router({ mergeParams: true });

const { getReviewsByVendor, submitReview } = require('../controllers/reviewController');

// GET /api/vendors/:vendorId/reviews
router.get('/:vendorId/reviews', getReviewsByVendor);

// POST /api/vendors/:vendorId/reviews
router.post('/:vendorId/reviews', submitReview);

module.exports = router;
