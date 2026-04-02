const mongoose = require('mongoose');
const MenuItem = require('../models/MenuItem');

// ─── GET /api/vendors/:vendorId/menu (public) ─────────────────────────────────
const getMenuByVendor = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.vendorId)) {
      return res.status(400).json({ success: false, error: 'Invalid vendor ID.' });
    }

    const menuItems = await MenuItem.find({
      vendorId: req.params.vendorId,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: { count: menuItems.length, menuItems },
    });
  } catch (error) {
    console.error('getMenuByVendor error:', error.message);
    return res
      .status(500)
      .json({ success: false, error: 'Server error fetching menu.' });
  }
};

// ─── POST /api/menu (protected) ───────────────────────────────────────────────
const addMenuItem = async (req, res) => {
  try {
    if (req.params.vendorId !== req.vendor.vendorId) {
      return res.status(403).json({ success: false, error: 'Unauthorized vendor.' });
    }
    const { name, price, isAvailable } = req.body;

    if (!name) {
      return res
        .status(400)
        .json({ success: false, error: 'Item name is required.' });
    }

    if (price === undefined || price === null || price === '') {
      return res
        .status(400)
        .json({ success: false, error: 'Item price is required.' });
    }

    const parsedPrice = Number(price);
    if (isNaN(parsedPrice) || parsedPrice < 0) {
      return res.status(400).json({
        success: false,
        error: 'Price must be a number greater than or equal to 0.',
      });
    }

    const photoUrl = req.file ? req.file.path : null;

    const menuItem = await MenuItem.create({
      vendorId: req.params.vendorId,
      name,
      price: parsedPrice,
      photoUrl,
      isAvailable: isAvailable !== undefined ? (isAvailable === 'true' || isAvailable === true) : true,
    });

    return res.status(201).json({ success: true, data: { menuItem } });
  } catch (error) {
    console.error('addMenuItem error:', error.message);
    return res
      .status(500)
      .json({ success: false, error: 'Server error adding menu item.' });
  }
};

// ─── PUT /api/menu/:itemId (protected) ───────────────────────────────────────
const updateMenuItem = async (req, res) => {
  try {
    if (req.params.vendorId !== req.vendor.vendorId) {
      return res.status(403).json({ success: false, error: 'Unauthorized vendor.' });
    }
    const item = await MenuItem.findById(req.params.itemId);
    if (!item) {
      return res
        .status(404)
        .json({ success: false, error: 'Menu item not found.' });
    }

    if (item.vendorId.toString() !== req.vendor.vendorId.toString()) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to update this item.',
      });
    }

    const updateObj = {};

    if (req.body.name !== undefined) updateObj.name = req.body.name;

    if (req.body.price !== undefined) {
      const parsedPrice = Number(req.body.price);
      if (isNaN(parsedPrice) || parsedPrice < 0) {
        return res.status(400).json({
          success: false,
          error: 'Price must be a number greater than or equal to 0.',
        });
      }
      updateObj.price = parsedPrice;
    }

    if (req.body.isAvailable !== undefined) {
      updateObj.isAvailable = req.body.isAvailable === 'true' || req.body.isAvailable === true;
    }

    if (req.file) {
      updateObj.photoUrl = req.file.path;
    }

    const updatedItem = await MenuItem.findByIdAndUpdate(
      req.params.itemId,
      { $set: updateObj },
      { new: true, runValidators: true }
    );

    return res.status(200).json({ success: true, data: { menuItem: updatedItem } });
  } catch (error) {
    console.error('updateMenuItem error:', error.message);
    return res
      .status(500)
      .json({ success: false, error: 'Server error updating menu item.' });
  }
};

// ─── DELETE /api/menu/:itemId (protected) ────────────────────────────────────
const deleteMenuItem = async (req, res) => {
  try {
    if (req.params.vendorId !== req.vendor.vendorId) {
      return res.status(403).json({ success: false, error: 'Unauthorized vendor.' });
    }
    const item = await MenuItem.findById(req.params.itemId);
    if (!item) {
      return res
        .status(404)
        .json({ success: false, error: 'Menu item not found.' });
    }

    if (item.vendorId.toString() !== req.vendor.vendorId.toString()) {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to delete this item.',
      });
    }

    await MenuItem.findByIdAndDelete(req.params.itemId);

    return res.status(200).json({
      success: true,
      data: { message: 'Menu item deleted successfully.' },
    });
  } catch (error) {
    console.error('deleteMenuItem error:', error.message);
    return res
      .status(500)
      .json({ success: false, error: 'Server error deleting menu item.' });
  }
};

module.exports = { getMenuByVendor, addMenuItem, updateMenuItem, deleteMenuItem };
