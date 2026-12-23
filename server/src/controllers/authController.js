const User = require('../models/User');
const Booking = require('../models/Booking');
const { generateToken } = require('../utils/generateToken');

// POST /api/auth/register
async function register(req, res, next) {
  try {
    const { name, email, password, phone, preferredCity } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required.'
      });
    }

    if (String(password).length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.'
      });
    }

    const existing = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.'
      });
    }

    const user = await User.create({
      name: String(name).trim(),
      email: String(email).toLowerCase().trim(),
      password,
      phone: phone ? String(phone).trim() : '',
      preferredCity: preferredCity ? String(preferredCity).trim() : 'Mumbai',
      role: 'user'
    });

    const token = generateToken(user);

    return res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      token,
      user: user.toSafeObject()
    });
  } catch (err) {
    return next(err);
  }
}

// POST /api/auth/login
async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password.'
      });
    }

    const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    const token = generateToken(user);

    return res.json({
      success: true,
      message: `Welcome back, ${user.name}!`,
      token,
      user: user.toSafeObject()
    });
  } catch (err) {
    return next(err);
  }
}

// GET /api/auth/me
async function getMe(req, res, next) {
  try {
    const [totalBookings, confirmedBookings, spendAgg] = await Promise.all([
      Booking.countDocuments({ user: req.user._id }),
      Booking.countDocuments({ user: req.user._id, status: 'confirmed' }),
      Booking.aggregate([
        { $match: { user: req.user._id, status: 'confirmed' } },
        { $group: { _id: null, totalSpent: { $sum: '$totalAmount' }, totalSeats: { $sum: { $size: '$seats' } } } }
      ])
    ]);

    const stats = spendAgg[0] || { totalSpent: 0, totalSeats: 0 };

    return res.json({
      success: true,
      user: req.user.toSafeObject(),
      stats: {
        totalBookings,
        confirmedBookings,
        totalSeats: stats.totalSeats,
        totalSpent: stats.totalSpent
      }
    });
  } catch (err) {
    return next(err);
  }
}

// PUT /api/auth/me
async function updateMe(req, res, next) {
  try {
    const { name, phone, preferredCity } = req.body;
    const updates = {};

    if (name !== undefined && String(name).trim()) updates.name = String(name).trim();
    if (phone !== undefined) updates.phone = String(phone).trim();
    if (preferredCity !== undefined && String(preferredCity).trim()) {
      updates.preferredCity = String(preferredCity).trim();
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true
    });

    return res.json({
      success: true,
      message: 'Profile updated successfully.',
      user: user.toSafeObject()
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { register, login, getMe, updateMe };
