const Vendor = require('../models/Vendor');
const MenuItem = require('../models/MenuItem');
const Review = require('../models/Review');

const VALID_CATEGORIES = [
  'Food & Beverages', 'Fresh Vegetables', 'Agriculture & Grains', 'Clothes & Textiles',
  'Electronics & Mobile', 'Home & Kitchen', 'Beauty & Personal Care', 'Books & Stationery',
  'Toys & Games', 'Jewellery & Accessories', 'Hardware & Tools', 'Herbs & Ayurveda',
  'Dairy Products', 'Bakery & Sweets', 'Art & Handicrafts', 'General Store',
  'Auto Parts', 'Flowers & Plants', 'Footwear', 'Music & Instruments',
  // Legacy aliases — backward compatibility
  'Food', 'Clothes', 'Electronics', 'Other'
];

// ─── GET /api/vendors ─────────────────────────────────────────────────────────
const getAllVendors = async (req, res) => {
  try {
    const { category, city, isOpen, search } = req.query;
    const query = {};

    if (category) {
      query.category = category;
    }

    if (city) {
      query.city = { $regex: city, $options: 'i' };
    }

    if (isOpen !== undefined && isOpen !== '') {
      query.isOpen = isOpen === 'true';
    }

    if (search) {
      const searchRegex = { $regex: search, $options: 'i' };
      query.$or = [{ name: searchRegex }, { description: searchRegex }];
    }

    const vendors = await Vendor.find(query)
      .select('-passwordHash')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: { count: vendors.length, vendors },
    });
  } catch (error) {
    console.error('getAllVendors error:', error.message);
    return res.status(500).json({ success: false, error: 'Server error fetching vendors.' });
  }
};

// ─── GET /api/vendors/:id ─────────────────────────────────────────────────────
const getVendorById = async (req, res, next) => {
  try {
    const vendor = await Vendor.findById(req.params.id).select('-passwordHash');
    if (!vendor) {
      return res.status(404).json({ success: false, error: 'Vendor not found.' });
    }

    const menuItems = await MenuItem.find({
      vendorId: req.params.id,
      isAvailable: true,
    }).sort({ createdAt: -1 });

    const reviews = await Review.find({ vendorId: req.params.id }).sort({
      createdAt: -1,
    });

    const avgRating =
      reviews.length > 0
        ? (
            reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
          ).toFixed(1)
        : null;

    return res.status(200).json({
      success: true,
      data: {
        vendor,
        menuItems,
        reviews,
        avgRating,
        reviewCount: reviews.length,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ─── PUT /api/vendors/profile (protected) ────────────────────────────────────
const updateVendorProfile = async (req, res) => {
  try {
    const vendorId = req.vendor.vendorId;

    const ALLOWED_FIELDS = [
      'name',
      'ownerName',
      'description',
      'upiId',
      'city',
      'state',
      'latitude',
      'longitude',
      'isOpen',
      'category',
    ];

    // Build update obj from only allowed fields present in body
    const updateObj = {};
    ALLOWED_FIELDS.forEach((field) => {
      if (req.body[field] !== undefined) {
        updateObj[field] = req.body[field];
      }
    });

    // Validate category if provided
    if (updateObj.category && !VALID_CATEGORIES.includes(updateObj.category)) {
      return res.status(400).json({
        success: false,
        error: `Category must be one of: ${VALID_CATEGORIES.join(', ')}.`,
      });
    }

    const updatedVendor = await Vendor.findByIdAndUpdate(
      vendorId,
      { $set: updateObj },
      { new: true, runValidators: true }
    ).select('-passwordHash');

    if (!updatedVendor) {
      return res.status(404).json({ success: false, error: 'Vendor not found.' });
    }

    return res.status(200).json({
      success: true,
      data: { vendor: updatedVendor },
    });
  } catch (error) {
    console.error('updateVendorProfile error:', error.message);
    return res.status(500).json({ success: false, error: 'Server error updating profile.' });
  }
};

// ─── POST /api/vendors/profile/photo (protected) ─────────────────────────────
const uploadShopPhoto = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No photo uploaded.' });
    }

    // Cloudinary URL is stored in req.file.path by multer-storage-cloudinary
    const photoUrl = req.file.path;

    const updatedVendor = await Vendor.findByIdAndUpdate(
      req.vendor.vendorId,
      { photoUrl },
      { new: true }
    ).select('-passwordHash');

    if (!updatedVendor) {
      return res.status(404).json({ success: false, error: 'Vendor not found.' });
    }

    return res.status(200).json({
      success: true,
      data: { photoUrl, vendor: updatedVendor },
    });
  } catch (error) {
    console.error('uploadShopPhoto error:', error.message);
    return res.status(500).json({ success: false, error: 'Server error uploading photo.' });
  }
};

module.exports = {
  getAllVendors,
  getVendorById,
  updateVendorProfile,
  uploadShopPhoto,
};
