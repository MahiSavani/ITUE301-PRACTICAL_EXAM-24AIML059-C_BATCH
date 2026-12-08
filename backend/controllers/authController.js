const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');

const register = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body || {};
    const requiredValues = [name, email, password, phone];

    if (
      requiredValues.some(
        (value) => typeof value !== 'string' || value.trim().length === 0
      )
    ) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, password, and phone are required',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingCustomer = await Customer.findOne({ email: normalizedEmail });

    if (existingCustomer) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists',
      });
    }

    const customer = await Customer.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      phone: phone.trim(),
    });

    const customerDetails = customer.toObject();
    delete customerDetails.password;

    return res.status(201).json({
      success: true,
      message: 'Customer registered successfully',
      customer: customerDetails,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists',
      });
    }

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error('Registration failed:', error);
    return res.status(500).json({
      success: false,
      message: 'Unable to register customer',
    });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (
      typeof email !== 'string' ||
      email.trim().length === 0 ||
      typeof password !== 'string' ||
      password.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
      });
    }

    const customer = await Customer.findOne({
      email: email.trim().toLowerCase(),
    }).select('+password');

    if (
      !customer ||
      !(await bcrypt.compare(password, customer.password))
    ) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      throw new Error('JWT_SECRET is not configured');
    }

    const token = jwt.sign(
      { sub: customer._id.toString(), role: customer.role },
      jwtSecret,
      { expiresIn: '1d' }
    );
    const customerDetails = customer.toObject();
    delete customerDetails.password;

    return res.status(200).json({
      success: true,
      token,
      customer: customerDetails,
    });
  } catch (error) {
    console.error('Login failed:', error);
    return res.status(500).json({
      success: false,
      message: 'Unable to log in',
    });
  }
};

module.exports = { register, login };
