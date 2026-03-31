const router = require('express').Router();
const { registerVendor, loginVendor, getMe } = require('../controllers/authController');
const { protectRoute } = require('../middleware/auth');

// POST /api/auth/register
router.post('/register', registerVendor);

// POST /api/auth/login
router.post('/login', loginVendor);

// GET /api/auth/me
router.get('/me', protectRoute, getMe);

module.exports = router;
