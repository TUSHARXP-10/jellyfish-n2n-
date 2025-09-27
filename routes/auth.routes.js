const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { check, validationResult } = require('express-validator');
const auth = require('../middleware/auth');

// User model would be imported here
// const User = require('../models/User');

/**
 * @route   POST /api/auth/register
 * @desc    Register a user
 * @access  Public
 */
router.post('/register', [
  check('name', 'Name is required').not().isEmpty(),
  check('email', 'Please include a valid email').isEmail(),
  check('password', 'Please enter a password with 6 or more characters').isLength({ min: 6 }),
  check('tenantId', 'Tenant ID is required').not().isEmpty()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { name, email, password, tenantId } = req.body;

  try {
    // For demo purposes, we'll skip the actual user creation
    // In a real implementation, you would:
    // 1. Check if user exists
    // 2. Create a new user with hashed password
    // 3. Save to database

    // Create JWT payload
    const payload = {
      user: {
        id: '123456789', // Demo user ID
        email,
        name,
        tenantId
      }
    };

    // Sign token
    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: '24h' },
      (err, token) => {
        if (err) throw err;
        res.json({ token });
      }
    );
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

/**
 * @route   POST /api/auth/login
 * @desc    Authenticate user & get token
 * @access  Public
 */
router.post('/login', [
  check('email', 'Please include a valid email').isEmail(),
  check('password', 'Password is required').exists()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { email, password } = req.body;

  try {
    // For demo purposes, we'll skip the actual authentication
    // In a real implementation, you would:
    // 1. Find the user by email
    // 2. Compare passwords
    // 3. Return JWT if valid

    // Demo user for testing
    const user = {
      id: '123456789',
      name: 'Demo User',
      email: email,
      tenantId: 'demo-tenant'
    };

    // Create JWT payload
    const payload = {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        tenantId: user.tenantId
      }
    };

    // Sign token
    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: '24h' },
      (err, token) => {
        if (err) throw err;
        res.json({ token });
      }
    );
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server error');
  }
});

/**
 * @route   GET /api/auth/user
 * @desc    Get user data
 * @access  Private
 */
router.get('/user', auth, async (req, res) => {
  try {
    // For demo purposes, we'll return the user from the token
    // In a real implementation, you would fetch from database
    res.json({
      id: req.user.id,
      name: req.user.name,
      email: req.user.email,
      tenantId: req.user.tenantId
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;