<<<<<<< HEAD

=======
>>>>>>> d1254c4 (Setup backend and MongoDB Atlas connection)
require('dotenv').config();

const express = require('express');
const cors = require('cors');
<<<<<<< HEAD
const mongoose = require('mongoose');
const authRoutes = require('./routes/authRoutes');
const parcelRoutes = require('./routes/parcelRoutes');
=======
const connectDB = require('./config/db');
>>>>>>> d1254c4 (Setup backend and MongoDB Atlas connection)

const app = express();
const port = process.env.PORT || 5000;

<<<<<<< HEAD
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
=======
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

const startServer = async () => {
  try {
    await connectDB();
    app.listen(port, () => {
      console.log(`Server listening on port ${port}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
>>>>>>> d1254c4 (Setup backend and MongoDB Atlas connection)
    process.exit(1);
  }
};

<<<<<<< HEAD
// Start application
if (require.main === module) {
  startServer();
}

module.exports = app;
=======
startServer();
>>>>>>> d1254c4 (Setup backend and MongoDB Atlas connection)
