const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');

const authenticateToken = async (req, res, next) => {
  const authorization = req.get('authorization') || '';
  const bearerMatch = authorization.match(/^Bearer\s+(\S+)$/i);

  if (!bearerMatch) {
    return res.status(401).json({
      success: false,
      message: 'Authentication token is required',
    });
  }

  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    console.error('JWT_SECRET is not configured');
    return res.status(500).json({
      success: false,
      message: 'Authentication is not configured',
    });
  }

  let payload;
  try {
    payload = jwt.verify(bearerMatch[1], jwtSecret);
  } catch {
    return res.status(401).json({
      success: false,
      message: 'Authentication token is invalid or expired',
    });
  }

  if (
    typeof payload !== 'object' ||
    typeof payload.sub !== 'string' ||
    !/^[a-f\d]{24}$/i.test(payload.sub)
  ) {
    return res.status(401).json({
      success: false,
      message: 'Authentication token is invalid',
    });
  }

  try {
    const customer = await Customer.findById(payload.sub).select('_id role');
    if (!customer) {
      return res.status(401).json({
        success: false,
        message: 'Customer account is no longer available',
      });
    }

    req.user = {
      id: customer._id.toString(),
      role: customer.role,
    };

    return next();
  } catch (error) {
    console.error('Authentication account lookup failed:', error);
    return res.status(500).json({
      success: false,
      message: 'Unable to authenticate request',
    });
  }
};

const authorizeRoles = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication is required',
    });
  }

  if (!allowedRoles.includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: 'You do not have permission to perform this action',
    });
  }

  return next();
};

module.exports = { authenticateToken, authorizeRoles };
