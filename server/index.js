require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const vendorRoutes = require('./routes/vendorRoutes');
const menuRoutes = require('./routes/menuRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
require('./config/cloudinary'); // initialises Cloudinary on startup ✅

// ─── Connect to MongoDB ───────────────────────────────────────────────────────
connectDB();

// ─── Create Express App ───────────────────────────────────────────────────────
const app = express();
const isDev = process.env.NODE_ENV === 'development';

// ─── Security Middleware ──────────────────────────────────────────────────────
app.use(helmet({ crossOriginResourcePolicy: false }));

// ─── Rate Limiting ────────────────────────────────────────────────────────────
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === 'production' ? 10 : 9999, // 10 in prod, unlimited in dev
  skip: (req) => {
    // Skip rate limiting for localhost during development
    const isLocalhost = req.ip === '127.0.0.1' || 
                       req.ip === '::1' ||
                       req.hostname === 'localhost';
    const isDevelopment = process.env.NODE_ENV === 'development';
    return isLocalhost || isDevelopment;
  },
  message: {
    success: false,
    error: 'Too many login/register attempts. Please try again in 15 minutes.'
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// ─── CORS (Must be before routes) ─────────────────────────────────────────────
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:3000',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:5174',
  'https://street-vendor-digital-shop-builder.vercel.app',
  process.env.CLIENT_URL
].filter(Boolean);

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  optionsSuccessStatus: 200
}));

// ─── Body Parsers ─────────────────────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      status: 'OK',
      project: 'VendorConnect India',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development',
    },
  });
});

// ─── Routes ───────────────────────────────────────────────────────────────────
// Apply rate limiting only to auth routes
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/vendors', vendorRoutes);
// Note: menuRoutes is now nested under vendorRoutes
app.use('/api/payment', paymentRoutes);

// ─── 404 Handler ──────────────────────────────────────────────────────────────
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    error: `Route ${req.method} ${req.originalUrl} not found.`,
  });
});

// ─── Global Error Handler ─────────────────────────────────────────────────────
// Must be last and must have exactly 4 parameters for Express to treat it
// as an error-handling middleware.
app.use((err, req, res, next) => {
  if (isDev) console.error('❌ Error:', err.message);

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ success: false, error: messages.join(', ') });
  }

  // Mongoose duplicate key error (e.g. unique phone/email)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(409).json({
      success: false,
      error: `${field} already exists.`,
    });
  }

  // Mongoose invalid ObjectId (CastError)
  if (err.name === 'CastError') {
    return res
      .status(400)
      .json({ success: false, error: 'Invalid ID format.' });
  }

  // JWT error (safety net — auth middleware handles these first)
  if (err.name === 'JsonWebTokenError') {
    return res.status(403).json({ success: false, error: 'Invalid token.' });
  }

  // Rate limit error
  if (err.status === 429) {
    return res.status(429).json({
      success: false,
      error: err.message || 'Too many requests. Please try again later.',
    });
  }

  // Default: internal server error
  // Don't expose stack trace in production
  const errorMsg = isDev ? err.message : 'Internal server error.';
  return res.status(err.status || 500).json({
    success: false,
    error: errorMsg,
  });
});

// ─── Start Server ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  if (isDev) {
    console.log('🚀 VendorConnect India server running on port', PORT);
    console.log('📡 Health check: http://localhost:' + PORT + '/api/health');
    console.log('🌐 Client allowed from:', process.env.CLIENT_URL);
  } else {
    console.log('🚀 Server running on port', PORT);
  }
});

module.exports = app;
