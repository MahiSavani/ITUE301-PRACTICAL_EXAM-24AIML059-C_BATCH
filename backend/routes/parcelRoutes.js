const express = require('express');
const {
  getAllParcels,
  createParcel,
  getMyShipments,
  trackParcel,
  updateParcelStatus,
} = require('../controllers/parcelController');
const {
  authenticateToken,
  authorizeRoles,
} = require('../middleware/authMiddleware');

const router = express.Router();

router.get(
  '/',
  authenticateToken,
  authorizeRoles('admin', 'agent'),
  getAllParcels
);
router.post(
  '/',
  authenticateToken,
  authorizeRoles('customer'),
  createParcel
);
router.get(
  '/my',
  authenticateToken,
  authorizeRoles('customer'),
  getMyShipments
);
router.get('/track/:trackingId', trackParcel);
router.patch(
  '/:id/status',
  authenticateToken,
  authorizeRoles('admin', 'agent'),
  updateParcelStatus
);

module.exports = router;
