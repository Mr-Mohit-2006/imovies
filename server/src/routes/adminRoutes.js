const express = require('express');
const { getDashboardStats, getAllBookings } = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.use(protect, adminOnly);
router.get('/stats', getDashboardStats);
router.get('/bookings', getAllBookings);

module.exports = router;
