const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Vendor = require('../models/Vendor');

const isDev = process.env.NODE_ENV === 'development';

// ─── Helper ───────────────────────────────────────────────────────────────────
const signToken = (vendor) =>
  jwt.sign(
    { vendorId: vendor._id, phone: vendor.phone },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

const VALID_CATEGORIES = [
  'Food & Beverages', 'Fresh Vegetables', 'Agriculture & Grains', 'Clothes & Textiles',
  'Electronics & Mobile', 'Home & Kitchen', 'Beauty & Personal Care', 'Books & Stationery',
  'Toys & Games', 'Jewellery & Accessories', 'Hardware & Tools', 'Herbs & Ayurveda',
  'Dairy Products', 'Bakery & Sweets', 'Art & Handicrafts', 'General Store',
  'Auto Parts', 'Flowers & Plants', 'Footwear', 'Music & Instruments',
  // Legacy aliases — backward compatibility
  'Food', 'Clothes', 'Electronics', 'Other'
];

// ─── POST /api/auth/register ──────────────────────────────────────────────────
const registerVendor = async (req, res) => {
  try {
    if (isDev) console.log('📝 Register request received:', req.body);
    const {
      name,
      ownerName,
      phone,
      password,
      category,
      city,
      state,
      description,
      upiId,
      email,
    } = req.body;

    // ── Validations ──────────────────────────────────────────────────────────
    if (!name) {
      return res.status(400).json({ success: false, error: 'Name is required.' });
    }
    if (!ownerName) {
      return res
        .status(400)
        .json({ success: false, error: 'Owner name is required.' });
    }
    if (!phone) {
      return res
        .status(400)
        .json({ success: false, error: 'Phone number is required.' });
    }
    if (!password) {
      return res
        .status(400)
        .json({ success: false, error: 'Password is required.' });
    }
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        error: 'Password must be at least 6 characters.',
      });
    }
    if (category && !VALID_CATEGORIES.includes(category)) {
      return res.status(400).json({
        success: false,
        error: `Category must be one of: ${VALID_CATEGORIES.join(', ')}.`,
      });
    }

    // ── Duplicate checks ─────────────────────────────────────────────────────
    const existingPhone = await Vendor.findOne({ phone });
    if (existingPhone) {
      return res
        .status(409)
        .json({ success: false, error: 'Phone number already registered.' });
    }

    if (email) {
      const existingEmail = await Vendor.findOne({ email: email.toLowerCase() });
      if (existingEmail) {
        return res
          .status(409)
          .json({ success: false, error: 'Email already registered.' });
      }
    }

    // ── Hash password ─────────────────────────────────────────────────────────
    const passwordHash = await bcrypt.hash(password, 10);

    // ── Create & save vendor ──────────────────────────────────────────────────
    const vendor = await Vendor.create({
      name,
      ownerName,
      phone,
      passwordHash,
      category: category || 'Food & Beverages',
      city,
      state,
      description,
      upiId,
      email: email ? email.toLowerCase() : undefined,
    });

    console.log('✅ Vendor created:', vendor._id);

    // ── Issue JWT ─────────────────────────────────────────────────────────────
    const token = signToken(vendor);

    return res.status(201).json({
      success: true,
      data: {
        token,
        vendor: vendor.toJSON(),
      },
    });
  } catch (error) {
    if (isDev) {
      console.error('❌ registerVendor error:', error.message);
      console.error('Full error:', error);
    }
    return res.status(500).json({ success: false, error: 'Server error during registration.' });
  }
};

// ─── POST /api/auth/login ─────────────────────────────────────────────────────
const loginVendor = async (req, res) => {
  try {
    if (isDev) console.log('🔑 Login request received:', req.body);
    const { phone, password } = req.body;

    // ── Validations ──────────────────────────────────────────────────────────
    if (!phone) {
      return res
        .status(400)
        .json({ success: false, error: 'Phone number is required.' });
    }
    if (!password) {
      return res
        .status(400)
        .json({ success: false, error: 'Password is required.' });
    }

    // ── Find vendor ───────────────────────────────────────────────────────────
    // Use .select('+passwordHash') because toJSON strips it — we need it here
    console.log('🔍 Searching for vendor with phone:', phone);
    const vendor = await Vendor.findOne({ phone }).select('+passwordHash');
    console.log('👤 User found:', vendor ? 'YES' : 'NO');
    
    if (!vendor) {
      console.log('❌ No user found with phone:', phone);
      return res.status(404).json({
        success: false,
        error: 'No account found with this phone number.',
      });
    }

    // ── Verify password ───────────────────────────────────────────────────────
    console.log('🔐 Comparing passwords...');
    const isMatch = await bcrypt.compare(password, vendor.passwordHash);
    console.log('✓ Password match:', isMatch ? 'YES' : 'NO');
    
    if (!isMatch) {
      console.log('❌ Password mismatch for phone:', phone);
      return res
        .status(401)
        .json({ success: false, error: 'Incorrect password.' });
    }

    // ── Issue JWT ─────────────────────────────────────────────────────────────
    const token = signToken(vendor);

    if (isDev) console.log('✅ Login successful for vendor:', vendor.phone);

    return res.status(200).json({
      success: true,
      data: {
        token,
        vendor: vendor.toJSON(),
      },
    });
  } catch (error) {
    if (isDev) {
      console.error('❌ loginVendor error:', error.message);
      console.error('Full error:', error);
    }
    return res.status(500).json({ success: false, error: 'Server error during login.' });
  }
};

// ─── GET /api/auth/me ────────────────────────────────────────────────────────
const getMe = async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.vendor.vendorId);
    if (!vendor) {
      return res.status(404).json({ success: false, error: 'User not found.' });
    }
    return res.status(200).json({ success: true, data: { vendor } });
  } catch (error) {
    console.error('getMe error:', error.message);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
};

module.exports = { registerVendor, loginVendor, getMe };
