const Movie = require('../models/Movie');
const Theater = require('../models/Theater');
const Showtime = require('../models/Showtime');
const Booking = require('../models/Booking');
const User = require('../models/User');

// GET /api/admin/stats
async function getDashboardStats(req, res, next) {
  try {
    const [
      totalMovies,
      nowShowingCount,
      totalTheaters,
      totalShowtimes,
      totalUsers,
      totalBookings,
      confirmedBookings,
      revenueAgg,
      recentBookings
    ] = await Promise.all([
      Movie.countDocuments(),
      Movie.countDocuments({ status: 'now_showing' }),
      Theater.countDocuments(),
      Showtime.countDocuments(),
      User.countDocuments({ role: 'user' }),
      Booking.countDocuments(),
      Booking.countDocuments({ status: 'confirmed' }),
      Booking.aggregate([
        { $match: { status: 'confirmed' } },
        {
          $group: {
            _id: null,
            revenue: { $sum: '$totalAmount' },
            ticketsSold: { $sum: { $size: '$seats' } }
          }
        }
      ]),
      Booking.find()
        .populate('user', 'name email')
        .populate('movie', 'title posterUrl')
        .populate('theater', 'name city')
        .sort({ createdAt: -1 })
        .limit(12)
        .lean()
    ]);

    const financials = revenueAgg[0] || { revenue: 0, ticketsSold: 0 };

    return res.json({
      success: true,
      stats: {
        totalMovies,
        nowShowingCount,
        totalTheaters,
        totalShowtimes,
        totalUsers,
        totalBookings,
        confirmedBookings,
        revenue: financials.revenue,
        ticketsSold: financials.ticketsSold
      },
      recentBookings
    });
  } catch (err) {
    return next(err);
  }
}

// GET /api/admin/bookings
async function getAllBookings(req, res, next) {
  try {
    const bookings = await Booking.find()
      .populate('user', 'name email')
      .populate('movie', 'title posterUrl')
      .populate('theater', 'name city')
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    return res.json({ success: true, count: bookings.length, bookings });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getDashboardStats, getAllBookings };
