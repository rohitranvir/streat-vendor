const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Vendor = require('../models/Vendor');

// ─── Helper ───────────────────────────────────────────────────────────────────
const signToken = (vendor) =>
  jwt.sign(
    { vendorId: vendor._id, phone: vendor.phone },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

const VALID_CATEGORIES = ['food', 'vegetables', 'snacks', 'beverages', 'other'];

// ─── POST /api/auth/register ──────────────────────────────────────────────────
const registerVendor = async (req, res) => {
  try {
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
      category: category || 'food',
      city,
      state,
      description,
      upiId,
      email: email ? email.toLowerCase() : undefined,
    });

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
    console.error('registerVendor error:', error.message);
    return res.status(500).json({ success: false, error: 'Server error during registration.' });
  }
};

// ─── POST /api/auth/login ─────────────────────────────────────────────────────
const loginVendor = async (req, res) => {
  try {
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
    const vendor = await Vendor.findOne({ phone }).select('+passwordHash');
    if (!vendor) {
      return res.status(404).json({
        success: false,
        error: 'No account found with this phone number.',
      });
    }

    // ── Verify password ───────────────────────────────────────────────────────
    const isMatch = await bcrypt.compare(password, vendor.passwordHash);
    if (!isMatch) {
      return res
        .status(401)
        .json({ success: false, error: 'Incorrect password.' });
    }

    // ── Issue JWT ─────────────────────────────────────────────────────────────
    const token = signToken(vendor);

    return res.status(200).json({
      success: true,
      data: {
        token,
        vendor: vendor.toJSON(),
      },
    });
  } catch (error) {
    console.error('loginVendor error:', error.message);
    return res.status(500).json({ success: false, error: 'Server error during login.' });
  }
};

module.exports = { registerVendor, loginVendor };
