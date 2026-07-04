const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const requestRoutes = require('./routes/requestRoutes');
const adminRoutes = require('./routes/adminRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS
const corsOptions = {
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  optionsSuccessStatus: 200
};
app.use(cors(corsOptions));

// Body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health Check API
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'PakhtunKhawa Citizen Portal API is healthy and running.',
    data: {
      uptime: process.uptime(),
      timestamp: new Date()
    }
  });
});

// Mount modular routes
app.use('/api/auth', authRoutes);
app.use('/api/requests', requestRoutes);
app.use('/api/admin', adminRoutes);

// Catch-all route 404 handler
app.use((req, res, next) => {
  const error = new Error('API Route Not Found');
  error.status = 404;
  next(error);
});

// Global error handler
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`========================================`);
  console.log(`SERVER RUNNING IN PRODUCTION MODE`);
  console.log(`Port: ${PORT}`);
  console.log(`CORS Client Origin: ${corsOptions.origin}`);
  console.log(`========================================`);
});
