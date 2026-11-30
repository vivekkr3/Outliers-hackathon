const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');

const authRoutes = require('./routes/authRoutes');
const applicationRoutes = require('./routes/applicationRoutes');
const documentRoutes = require('./routes/documentRoutes');
const aiRoutes = require('./routes/aiRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const { errorMiddleware } = require('./middleware/errorMiddleware');
const { isCloudinaryConfigured } = require('./config/cloudinary');
const { isGeminiConfigured } = require('./config/gemini');

const app = express();

// Security headers
app.use(helmet());

// Cross-origin resource sharing
const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000')
  .split(',')
  .map((o) => o.trim());

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, or Postman)
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, true); // For hackathon flexibility
    },
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 500,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests from this IP. Please try again after 15 minutes.' }
});
app.use('/api', limiter);

// Body parsing with safe size limit
app.use(express.json({ limit: '64kb' }));
app.use(express.urlencoded({ extended: true, limit: '64kb' }));

// Health Check
app.get('/api/health', (req, res) => {
  const isDbConnected = mongoose.connection.readyState === 1;
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    database: isDbConnected ? 'connected' : 'disconnected (set MONGODB_URI in backend/.env)',
    cloudinary: isCloudinaryConfigured() ? 'active' : 'fallback-mock',
    ai: isGeminiConfigured() ? 'active' : 'deterministic-fallback'
  });
});

// Middleware to guard database-dependent routes if MongoDB is not connected
const requireDB = (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      message: 'MongoDB is not connected yet.',
      detail: 'Please configure your MongoDB Atlas connection URI in backend/.env: MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/onboardiq'
    });
  }
  next();
};

// API Routes
app.use('/api/auth', requireDB, authRoutes);
app.use('/api/applications', requireDB, applicationRoutes);
app.use('/api/applications/:id/documents', requireDB, documentRoutes);
app.use('/api', aiRoutes); // AI guidance & chat function with or without active database
app.use('/api/dashboard', requireDB, dashboardRoutes);

// 404 Route Handler
app.use((req, res) => {
  res.status(404).json({
    message: 'Endpoint not found',
    detail: `Cannot ${req.method} ${req.originalUrl}`
  });
});

// Centralized Error Handler
app.use(errorMiddleware);

module.exports = app;
