const Order = require('../models/Order');
const Vendor = require('../models/Vendor');
const Razorpay = require('razorpay');
const crypto = require('crypto');

// Extract keys safely defaults to fallback mode for tests
const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID || 'rzp_test_YourKeyIdHere';
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || 'YourKeySecretHere';

const razorpay = new Razorpay({
  key_id: RAZORPAY_KEY_ID,
  key_secret: RAZORPAY_KEY_SECRET,
});

exports.initiatePayment = async (req, res, next) => {
  try {
    const { vendorId, items, totalAmount } = req.body;

    if (!vendorId || !items || !items.length || !totalAmount) {
      return res.status(400).json({ success: false, error: 'Missing required order details' });
    }

    const vendor = await Vendor.findById(vendorId);
    if (!vendor) {
      return res.status(404).json({ success: false, error: 'Vendor not found' });
    }

    if (RAZORPAY_KEY_ID === 'rzp_test_YourKeyIdHere') {
      const mockOrder = await Order.create({
        vendorId,
        items,
        totalAmount,
        razorpayOrderId: 'MOCK_' + crypto.randomBytes(4).toString('hex'),
        status: 'pending'
      });
      return res.status(201).json({
        success: true,
        data: {
          orderId: mockOrder.razorpayOrderId,
          amount: Math.round(Number(totalAmount) * 100),
          currency: "INR",
          razorpayKeyId: "mock",
          vendorName: vendor.name,
          isMock: true
        }
      });
    }

    // Call Razorpay API to generate their live Order ID
    const options = {
      amount: Math.round(Number(totalAmount) * 100), // convert rupees to paise
      currency: "INR",
      receipt: "rcpto_" + crypto.randomBytes(4).toString('hex')
    };

    const rzpOrder = await razorpay.orders.create(options);

    // Save strictly to DB
    const order = await Order.create({
      vendorId,
      items,
      totalAmount,
      razorpayOrderId: rzpOrder.id,
      status: 'pending'
    });

    res.status(201).json({
      success: true,
      data: {
        orderId: rzpOrder.id,
        amount: rzpOrder.amount,
        currency: rzpOrder.currency,
        razorpayKeyId: RAZORPAY_KEY_ID,
        vendorName: vendor.name,
      }
    });

  } catch (error) {
    // Graceful error passing
    if (error.statusCode) {
      return res.status(500).json({ success: false, error: error.error?.description || 'Razorpay initialization failed' });
    }
    next(error);
  }
};

exports.verifyPayment = async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, isMock } = req.body;
    
    if (!razorpay_order_id) {
      return res.status(400).json({ success: false, error: 'Missing Razorpay parameters' });
    }

    const order = await Order.findOne({ razorpayOrderId: razorpay_order_id });
    if (!order) {
      return res.status(404).json({ success: false, error: 'Order trace not found in system' });
    }

    if (isMock) {
      order.status = 'completed';
      order.razorpayPaymentId = 'mock_tx_123';
      order.razorpaySignature = 'mock_sig_123';
      await order.save();
      return res.status(200).json({ success: true, data: order });
    }

    // Cryptographic validation
    const expectedSignature = crypto.createHmac('sha256', RAZORPAY_KEY_SECRET)
                                    .update(razorpay_order_id + "|" + razorpay_payment_id)
                                    .digest('hex');

    if (expectedSignature === razorpay_signature) {
      // Legitimately paid! Update the DB
      order.status = 'completed';
      order.razorpayPaymentId = razorpay_payment_id;
      order.razorpaySignature = razorpay_signature;
      await order.save();

      return res.status(200).json({
        success: true,
        data: order
      });
    } else {
      order.status = 'failed';
      await order.save();
      return res.status(400).json({ success: false, error: 'Invalid digital signature. Payment voided.' });
    }
  } catch (error) {
    next(error);
  }
};

exports.getReceipt = async (req, res, next) => {
  try {
    const { id } = req.params;
    const order = await Order.findOne({ razorpayOrderId: id }).populate('vendorId', 'name upiId phone');
    if (!order) {
      return res.status(404).json({ success: false, error: 'Receipt not found' });
    }
    res.status(200).json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
};
