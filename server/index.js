require('dotenv').config();

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const vendorRoutes = require('./routes/vendorRoutes');
const menuRoutes = require('./routes/menuRoutes');
require('./config/cloudinary'); // initialises Cloudinary on startup ✅

// ─── Connect to MongoDB ───────────────────────────────────────────────────────
connectDB();

// ─── Create Express App ───────────────────────────────────────────────────────
const app = express();

// ─── CORS ─────────────────────────────────────────────────────────────────────
const allowedOrigins = [
  process.env.CLIENT_URL,                                    // set in Render dashboard
  'https://street-vendor-digital-shop-builder.vercel.app',  // Vercel production
  'http://localhost:5173',                                    // Vite dev
  'http://localhost:5174',                                    // Vite dev (alt port)
].filter(Boolean); // remove undefined/null in case CLIENT_URL is not set

app.use(
  cors({
    origin: (origin, callback) => {
      // allow requests with no origin (curl, Postman, mobile apps)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error(`CORS: Origin ${origin} not allowed`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Handle pre-flight OPTIONS for all routes
app.options('*', cors());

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
app.use('/api/auth', authRoutes);
app.use('/api/vendors', vendorRoutes);
app.use('/api/menu', menuRoutes);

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
  console.error('❌ Error:', err.message);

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

  // Default: internal server error
  return res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal server error.',
  });
});

// ─── Start Server ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log('🚀 VendorConnect India server running on port', PORT);
  console.log('📡 Health check: http://localhost:' + PORT + '/api/health');
  console.log('🌐 Client allowed from:', process.env.CLIENT_URL);
});

module.exports = app;
