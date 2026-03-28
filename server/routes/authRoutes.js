const router = require('express').Router();
const { registerVendor, loginVendor } = require('../controllers/authController');

// POST /api/auth/register
router.post('/register', registerVendor);

// POST /api/auth/login
router.post('/login', loginVendor);

module.exports = router;
