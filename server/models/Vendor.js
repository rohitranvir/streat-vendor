const mongoose = require('mongoose');

const VendorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    ownerName: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    email: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
      enum: [
        'Food & Beverages', 'Fresh Vegetables', 'Agriculture & Grains', 'Clothes & Textiles',
        'Electronics & Mobile', 'Home & Kitchen', 'Beauty & Personal Care', 'Books & Stationery',
        'Toys & Games', 'Jewellery & Accessories', 'Hardware & Tools', 'Herbs & Ayurveda',
        'Dairy Products', 'Bakery & Sweets', 'Art & Handicrafts', 'General Store',
        'Auto Parts', 'Flowers & Plants', 'Footwear', 'Music & Instruments',
        // Legacy aliases — kept for backward compatibility
        'Food', 'Clothes', 'Electronics', 'Other'
      ],
      default: 'Food & Beverages',
    },
    description: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    upiId: {
      type: String,
      trim: true,
    },
    latitude: {
      type: Number,
    },
    longitude: {
      type: Number,
    },
    city: {
      type: String,
      trim: true,
    },
    state: {
      type: String,
      trim: true,
    },
    isOpen: {
      type: Boolean,
      default: true,
    },
    photoUrl: {
      type: String,
    },
    avgRating: {
      type: Number,
      default: 0,
    },
    totalReviews: {
      type: Number,
      default: 0,
    },
    totalOrders: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// Virtual: public profile without passwordHash
VendorSchema.virtual('publicProfile').get(function () {
  const obj = this.toObject();
  delete obj.passwordHash;
  return obj;
});

// Strip passwordHash from all JSON serialisation
VendorSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.passwordHash;
  return obj;
};

module.exports = mongoose.model('Vendor', VendorSchema);
