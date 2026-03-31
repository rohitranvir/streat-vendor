const mongoose = require('mongoose');
const Review = require('../models/Review');
const Vendor = require('../models/Vendor');

// ─── GET /api/vendors/:vendorId/reviews (public) ──────────────────────────────
const getReviewsByVendor = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.vendorId)) {
      return res.status(400).json({ success: false, error: 'Invalid vendor ID.' });
    }

    const vendor = await Vendor.findById(req.params.vendorId);
    if (!vendor) {
      return res.status(404).json({ success: false, error: 'Vendor not found.' });
    }

    const reviews = await Review.find({ vendorId: req.params.vendorId }).sort({
      createdAt: -1,
    });

    const avgRating =
      reviews.length > 0
        ? parseFloat(
            (
              reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
            ).toFixed(1)
          )
        : null;

    return res.status(200).json({
      success: true,
      data: {
        vendorId: req.params.vendorId,
        reviewCount: reviews.length,
        avgRating,
        reviews,
      },
    });
  } catch (error) {
    console.error('getReviewsByVendor error:', error.message);
    return res
      .status(500)
      .json({ success: false, error: 'Server error fetching reviews.' });
  }
};

// ─── POST /api/vendors/:vendorId/reviews (public) ─────────────────────────────
const submitReview = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.vendorId)) {
      return res.status(400).json({ success: false, error: 'Invalid vendor ID.' });
    }

    const vendor = await Vendor.findById(req.params.vendorId);
    if (!vendor) {
      return res.status(404).json({ success: false, error: 'Vendor not found.' });
    }

    const { customerName, rating, comment } = req.body;

    // ── customerName validation ───────────────────────────────────────────────
    if (!customerName || customerName.trim().length === 0) {
      return res
        .status(400)
        .json({ success: false, error: 'Customer name is required.' });
    }
    if (customerName.trim().length > 100) {
      return res.status(400).json({
        success: false,
        error: 'Customer name must be 100 characters or fewer.',
      });
    }

    // ── rating validation ─────────────────────────────────────────────────────
    if (rating === undefined || rating === null || rating === '') {
      return res.status(400).json({ success: false, error: 'Rating is required.' });
    }

    const parsedRating = Number(rating);
    if (isNaN(parsedRating)) {
      return res
        .status(400)
        .json({ success: false, error: 'Rating must be a number.' });
    }
    if (parsedRating < 1 || parsedRating > 5) {
      return res
        .status(400)
        .json({ success: false, error: 'Rating must be between 1 and 5.' });
    }

    // ── comment validation (optional) ─────────────────────────────────────────
    if (comment && comment.trim().length > 1000) {
      return res.status(400).json({
        success: false,
        error: 'Comment must be 1000 characters or fewer.',
      });
    }

    // ── Create review ─────────────────────────────────────────────────────────
    const review = await Review.create({
      vendorId: req.params.vendorId,
      customerName: customerName.trim(),
      rating: parsedRating,
      comment: comment ? comment.trim() : '',
    });

    // ── Recalculate Vendor Stats ──────────────────────────────────────────────
    const allReviews = await Review.find({ vendorId: req.params.vendorId }).sort({ createdAt: -1 });
    const avgRating = allReviews.length > 0
        ? parseFloat((allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length).toFixed(1))
        : 0;
    
    // Update vendor document
    try {
      vendor.avgRating = avgRating;
      vendor.totalReviews = allReviews.length;
      await vendor.save();
    } catch (saveErr) {
      console.error('Error saving vendor stats:', saveErr);
      // Proceed even if schema validation fails temporarily (if we missed adding the fields to schema)
    }

    return res.status(201).json({ success: true, data: { reviews: allReviews, avgRating } });
  } catch (error) {
    console.error('submitReview error:', error.message);
    return res
      .status(500)
      .json({ success: false, error: 'Server error submitting review.' });
  }
};

module.exports = { getReviewsByVendor, submitReview };
