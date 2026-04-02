const router = require('express').Router();
const { initiatePayment, verifyPayment, getReceipt } = require('../controllers/paymentController');

// POST /api/payment/initiate
router.post('/initiate', initiatePayment);

// POST /api/payment/verify
router.post('/verify', verifyPayment);

// GET /api/payment/receipt/:id
router.get('/receipt/:id', getReceipt);

module.exports = router;
