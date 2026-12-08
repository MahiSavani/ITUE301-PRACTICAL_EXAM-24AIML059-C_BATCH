
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const authRoutes = require('./routes/authRoutes');
const parcelRoutes = require('./routes/parcelRoutes');

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Health check route
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'SwiftParcel backend is running',
    database:
      mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

// Authentication routes
app.use('/api/auth', authRoutes);

// Parcel booking and tracking routes
app.use('/api/parcels', parcelRoutes);

// Start server and connect MongoDB
const startServer = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error('MONGODB_URI is not configured in .env');
    }

    await mongoose.connect(process.env.MONGODB_URI);

    console.log(
      'MongoDB connected:',
      mongoose.connection.readyState
    );

    app.listen(port, () => {
      console.log(`Server listening on port ${port}`);
    });

  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

// Start application
if (require.main === module) {
  startServer();
}

module.exports = app;
