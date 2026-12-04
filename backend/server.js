 
const path = require('path');
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

dotenv.config({ path: path.join(__dirname, '.env') });

const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const bikeRoutes = require('./routes/bikeRoutes');
const contactRoutes = require('./routes/contactRoutes');

const app = express();

// Middleware
app.use(
  cors({
    origin:
      process.env.CLIENT_ORIGIN === '*'
        ? true
        : process.env.CLIENT_ORIGIN,
    credentials: true
  })
);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Main API Route
app.get('/api', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to BIKE WORLD API!',
    endpoints: {
      health: '/api/health',
      login: '/api/auth/login',
      register: '/api/auth/register',
      bikes: '/api/bikes',
      contact: '/api/contact'
    }
  });
});

// API Health Check
app.get('/api/health', (req, res) => {
  const dbReady = mongoose.connection.readyState === 1;

  res.status(200).json({
    success: true,
    service: 'BIKE WORLD API',
    database: dbReady ? 'connected' : 'disconnected'
  });
});

// REST API Routes
app.use('/api/auth', authRoutes);
app.use('/api/bikes', bikeRoutes);
app.use('/api/contact', contactRoutes);

// 404 Handler for Unknown API Routes
app.use('/api', (req, res) => {
  res.status(404).json({
    success: false,
    message: `API endpoint not found: ${req.method} ${req.originalUrl}`
  });
});

// Serve Frontend Static Files
const frontendPath = path.join(__dirname, '..', 'frontend');

app.use(express.static(frontendPath));

app.get('/', (req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});

// Centralized Error Handler
app.use((err, req, res, next) => {
  console.error('[SERVER ERROR]', err);

  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map(
      (e) => e.message
    );

    return res.status(400).json({
      success: false,
      message: errors[0] || 'Validation failed.',
      errors
    });
  }

  if (err.code === 11000) {
    const field =
      Object.keys(err.keyValue || {})[0] || 'field';

    return res.status(409).json({
      success: false,
      message: `Duplicate value for ${field}. Please use another value.`
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'Invalid identifier format.'
    });
  }

  return res.status(err.statusCode || 500).json({
    success: false,
    message:
      err.message ||
      'Internal server error. Please try again later.'
  });
});

// Server Port
const PORT = Number(process.env.PORT) || 5000;

// Start Server
const startServer = async () => {
  try {
    await connectDB();
  } catch (err) {
    console.warn(
      '[WARN] Server starting without active MongoDB connection. Configure backend/.env.'
    );
  }

  app.listen(PORT, () => {
    console.log('\n==========================================');
    console.log('       BIKE WORLD SERVER STARTED');
    console.log(`       http://localhost:${PORT}`);
    console.log(`       API: http://localhost:${PORT}/api`);
    console.log('==========================================\n');
  });
};

if (require.main === module) {
  startServer();
}

module.exports = app;
