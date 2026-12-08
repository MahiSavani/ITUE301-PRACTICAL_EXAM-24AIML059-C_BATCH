const { randomInt } = require('node:crypto');
const mongoose = require('mongoose');
const Parcel = require('../models/Parcel');

const allowedParcelTypes = ['standard', 'express'];
const parcelStatuses = [
  'Booked',
  'Picked Up',
  'In Transit',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

const statusDescriptions = {
  Booked: 'Parcel booking confirmed.',
  'Picked Up': 'Parcel picked up from the sender.',
  'In Transit': 'Parcel is on its way.',
  'Out for Delivery': 'Parcel is out for delivery.',
  Delivered: 'Parcel delivered successfully.',
  Cancelled: 'Parcel booking cancelled.',
};

const generateTrackingId = () => `SP-${randomInt(100000, 1000000)}`;

const getAllParcels = async (req, res) => {
  const status = typeof req.query.status === 'string' ? req.query.status : '';
  const search =
    typeof req.query.search === 'string' ? req.query.search.trim() : '';

  if (status && !parcelStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      message: 'Parcel status filter is invalid',
    });
  }

  if (search.length > 100) {
    return res.status(400).json({
      success: false,
      message: 'Search text must be 100 characters or fewer',
    });
  }

  const requestedPage = Number.parseInt(req.query.page, 10);
  const requestedLimit = Number.parseInt(req.query.limit, 10);
  const page = Number.isInteger(requestedPage) && requestedPage > 0
    ? requestedPage
    : 1;
  const limit =
    Number.isInteger(requestedLimit) && requestedLimit > 0
      ? Math.min(requestedLimit, 100)
      : 20;
  const filter = {};

  if (status) {
    filter.status = status;
  }

  if (search) {
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const searchExpression = new RegExp(escapedSearch, 'i');
    filter.$or = [
      { trackingId: searchExpression },
      { receiverName: searchExpression },
      { deliveryAddress: searchExpression },
    ];
  }

  try {
    const [parcels, total, statusCountsResult] = await Promise.all([
      Parcel.find(filter)
        .select(
          'trackingId senderName receiverName receiverPhone pickupAddress deliveryAddress weightKg parcelType status bookingDate trackingHistory createdAt updatedAt'
        )
        .sort({ bookingDate: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Parcel.countDocuments(filter),
      Parcel.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    ]);

    const statusCounts = Object.fromEntries(
      parcelStatuses.map((parcelStatus) => [parcelStatus, 0])
    );
    for (const item of statusCountsResult) {
      statusCounts[item._id] = item.count;
    }

    return res.status(200).json({
      success: true,
      parcels,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
      summary: {
        total: Object.values(statusCounts).reduce(
          (sum, count) => sum + count,
          0
        ),
        statusCounts,
      },
    });
  } catch (error) {
    console.error('Fetching parcel operations failed:', error);
    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve parcel operations',
    });
  }
};

const createParcel = async (req, res) => {
  try {
    const body = req.body || {};
    const requiredFields = [
      'senderName',
      'receiverName',
      'receiverPhone',
      'pickupAddress',
      'deliveryAddress',
    ];
    const missingFields = requiredFields.filter(
      (field) =>
        typeof body[field] !== 'string' || body[field].trim().length === 0
    );

    if (missingFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Required fields are missing: ${missingFields.join(', ')}`,
      });
    }

    const weightKg =
      typeof body.weightKg === 'number'
        ? body.weightKg
        : typeof body.weightKg === 'string' && body.weightKg.trim()
          ? Number(body.weightKg)
          : Number.NaN;
    if (!Number.isFinite(weightKg) || weightKg < 0.1 || weightKg > 30) {
      return res.status(400).json({
        success: false,
        message: 'Parcel weight must be between 0.1 kg and 30 kg',
      });
    }

    if (!allowedParcelTypes.includes(body.parcelType)) {
      return res.status(400).json({
        success: false,
        message: 'Parcel type must be standard or express',
      });
    }

    const bookingDate = new Date();
    const parcelDetails = {
      customerId: req.user.id,
      senderName: body.senderName.trim(),
      receiverName: body.receiverName.trim(),
      receiverPhone: body.receiverPhone.trim(),
      pickupAddress: body.pickupAddress.trim(),
      deliveryAddress: body.deliveryAddress.trim(),
      weightKg,
      parcelType: body.parcelType,
      status: 'Booked',
      bookingDate,
      trackingHistory: [
        {
          status: 'Booked',
          description: statusDescriptions.Booked,
          updatedAt: bookingDate,
        },
      ],
    };

    for (let attempt = 0; attempt < 5; attempt += 1) {
      try {
        const parcel = await Parcel.create({
          ...parcelDetails,
          trackingId: generateTrackingId(),
        });
        const result = parcel.toObject();
        delete result.customerId;

        return res.status(201).json({
          success: true,
          message: 'Parcel booked successfully',
          parcel: result,
        });
      } catch (error) {
        if (error.code === 11000) {
          if (attempt < 4) {
            continue;
          }
          return res.status(503).json({
            success: false,
            message: 'Unable to generate a tracking ID. Please try again',
          });
        }
        throw error;
      }
    }

    return res.status(503).json({
      success: false,
      message: 'Unable to generate a tracking ID. Please try again',
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error('Parcel booking failed:', error);
    return res.status(500).json({
      success: false,
      message: 'Unable to book parcel',
    });
  }
};

const getMyShipments = async (req, res) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .select(
        'trackingId senderName receiverName receiverPhone pickupAddress deliveryAddress weightKg parcelType status bookingDate trackingHistory createdAt updatedAt'
      )
      .sort({ bookingDate: -1 });

    return res.status(200).json({ success: true, parcels });
  } catch (error) {
    console.error('Fetching customer shipments failed:', error);
    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve shipments',
    });
  }
};

const trackParcel = async (req, res) => {
  const trackingId = req.params.trackingId.trim().toUpperCase();

  if (!/^SP-\d{6}$/.test(trackingId)) {
    return res.status(400).json({
      success: false,
      message: 'Tracking ID must use the format SP-123456',
    });
  }

  try {
    const parcel = await Parcel.findOne({ trackingId }).select(
      'trackingId parcelType weightKg status bookingDate trackingHistory'
    );

    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'No parcel was found with that tracking ID',
      });
    }

    return res.status(200).json({ success: true, parcel });
  } catch (error) {
    console.error('Parcel tracking lookup failed:', error);
    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve tracking details',
    });
  }
};

const updateParcelStatus = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: 'Parcel ID is invalid',
    });
  }

  const { status, description } = req.body || {};
  if (!parcelStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      message: `Status must be one of: ${parcelStatuses.join(', ')}`,
    });
  }

  if (description !== undefined && typeof description !== 'string') {
    return res.status(400).json({
      success: false,
      message: 'Status description must be text',
    });
  }

  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found',
      });
    }

    parcel.status = status;
    parcel.trackingHistory.push({
      status,
      description: description?.trim() || statusDescriptions[status],
      updatedAt: new Date(),
    });
    await parcel.save();

    return res.status(200).json({
      success: true,
      message: 'Parcel status updated',
      parcel: {
        trackingId: parcel.trackingId,
        status: parcel.status,
        trackingHistory: parcel.trackingHistory,
      },
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error('Parcel status update failed:', error);
    return res.status(500).json({
      success: false,
      message: 'Unable to update parcel status',
    });
  }
};

module.exports = {
  getAllParcels,
  createParcel,
  getMyShipments,
  trackParcel,
  updateParcelStatus,
};
