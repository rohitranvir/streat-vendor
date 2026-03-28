const jwt = require('jsonwebtoken');

const protectRoute = (req, res, next) => {
  // ─── STEP A: Extract token ─────────────────────────────────────────────────
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      error: 'Access denied. No token provided.',
    });
  }

  const token = authHeader.split(' ')[1];

  // ─── STEP B & C: Verify token + handle all error cases ────────────────────
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // Payload shape: { vendorId, phone, iat, exp }
    req.vendor = decoded;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        error: 'Token expired. Please login again.',
      });
    }

    if (error.name === 'JsonWebTokenError') {
      return res.status(403).json({
        success: false,
        error: 'Invalid token.',
      });
    }

    return res.status(500).json({
      success: false,
      error: 'Token verification failed.',
    });
  }
};

module.exports = { protectRoute };
