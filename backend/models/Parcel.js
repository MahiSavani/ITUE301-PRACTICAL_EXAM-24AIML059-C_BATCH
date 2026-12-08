const mongoose = require('mongoose');

<<<<<<< HEAD
const parcelStatuses = [
  'Booked',
  'Picked Up',
  'In Transit',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

const trackingEntrySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: parcelStatuses,
      required: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const parcelSchema = new mongoose.Schema(
  {
    trackingId: {
      type: String,
      required: true,
      unique: true,
      immutable: true,
      match: /^SP-\d{6}$/,
    },
    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: true,
      immutable: true,
    },
    senderName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    receiverName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    receiverPhone: {
      type: String,
      required: true,
      trim: true,
      minlength: 7,
      maxlength: 20,
    },
    pickupAddress: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
=======
const parcelSchema = new mongoose.Schema(
  {
    trackingNumber: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Customer',
      required: true,
    },
    originHub: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hub',
      required: true,
    },
    destinationHub: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hub',
      required: true,
    },
    weightKg: {
      type: Number,
      required: true,
      min: 0.01,
>>>>>>> d1254c4 (Setup backend and MongoDB Atlas connection)
    },
    deliveryAddress: {
      type: String,
      required: true,
      trim: true,
<<<<<<< HEAD
      maxlength: 500,
    },
    weightKg: {
      type: Number,
      required: true,
      min: 0.1,
      max: 30,
    },
    parcelType: {
      type: String,
      required: true,
      enum: ['standard', 'express'],
    },
    status: {
      type: String,
      required: true,
      enum: parcelStatuses,
      default: 'Booked',
    },
    bookingDate: {
      type: Date,
      required: true,
      default: Date.now,
    },
    trackingHistory: {
      type: [trackingEntrySchema],
      default: [],
=======
    },
    status: {
      type: String,
      enum: ['created', 'in_transit', 'out_for_delivery', 'delivered', 'cancelled'],
      default: 'created',
>>>>>>> d1254c4 (Setup backend and MongoDB Atlas connection)
    },
  },
  { timestamps: true }
);

<<<<<<< HEAD
parcelSchema.index({ customerId: 1, bookingDate: -1 });
parcelSchema.index({ status: 1, bookingDate: -1 });

=======
>>>>>>> d1254c4 (Setup backend and MongoDB Atlas connection)
module.exports = mongoose.model('Parcel', parcelSchema);
