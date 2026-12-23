const Showtime = require('../models/Showtime');
const Movie = require('../models/Movie');
const Theater = require('../models/Theater');
const { getSerializedLocks } = require('../utils/socket');

// GET /api/showtimes?movieId=&city=&date=
async function getShowtimes(req, res, next) {
  try {
    const { movieId, city, date, theaterId } = req.query;
    const query = {};

    if (movieId) {
      if (/^[0-9a-fA-F]{24}$/.test(movieId)) {
        query.movie = movieId;
      } else {
        const movie = await Movie.findOne({ slug: String(movieId).toLowerCase() }).select('_id').lean();
        if (!movie) return res.json({ success: true, count: 0, showtimes: [] });
        query.movie = movie._id;
      }
    }

    if (theaterId) query.theater = theaterId;
    if (date) query.date = date;

    let showtimes = await Showtime.find(query)
      .populate('movie', 'title slug posterUrl durationMins ageRating language formats')
      .populate('theater', 'name city address amenities')
      .sort({ date: 1, startTime: 1 })
      .lean();

    if (city && city !== 'All') {
      const target = city.toLowerCase();
      showtimes = showtimes.filter((st) => st.theater && st.theater.city.toLowerCase() === target);
    }

    const enriched = showtimes.map((st) => {
      const lockedSeats = getSerializedLocks(st._id);
      const totalSeats = st.rows * st.cols;
      const bookedCount = (st.bookedSeats || []).length;
      const heldCount = lockedSeats.length;
      return {
        ...st,
        totalSeats,
        bookedCount,
        heldCount,
        availableSeatsCount: Math.max(0, totalSeats - bookedCount - heldCount)
      };
    });

    return res.json({
      success: true,
      count: enriched.length,
      showtimes: enriched
    });
  } catch (err) {
    return next(err);
  }
}

// GET /api/showtimes/:id
async function getShowtimeById(req, res, next) {
  try {
    const showtime = await Showtime.findById(req.params.id)
      .populate('movie', 'title slug tagline posterUrl backdropUrl durationMins ageRating language genres formats rating')
      .populate('theater', 'name city address amenities')
      .lean();

    if (!showtime) {
      return res.status(404).json({ success: false, message: 'Showtime not found.' });
    }

    const lockedSeats = getSerializedLocks(showtime._id);
    const totalSeats = showtime.rows * showtime.cols;

    return res.json({
      success: true,
      showtime: {
        ...showtime,
        totalSeats,
        lockedSeats,
        availableSeatsCount: Math.max(0, totalSeats - (showtime.bookedSeats || []).length)
      }
    });
  } catch (err) {
    return next(err);
  }
}

// POST /api/showtimes (admin)
async function createShowtime(req, res, next) {
  try {
    const { movieId, theaterId, screenName, format, language, date, time, tierPricing, rows, cols } = req.body;

    if (!movieId || !theaterId || !date || !time) {
      return res.status(400).json({
        success: false,
        message: 'movieId, theaterId, date, and time are required.'
      });
    }

    const [movie, theater] = await Promise.all([
      Movie.findById(movieId),
      Theater.findById(theaterId)
    ]);

    if (!movie) return res.status(404).json({ success: false, message: 'Movie not found.' });
    if (!theater) return res.status(404).json({ success: false, message: 'Theater not found.' });

    const startTime = new Date(`${date}T${time}:00`);
    if (Number.isNaN(startTime.getTime())) {
      return res.status(400).json({ success: false, message: 'Invalid date or time format.' });
    }

    const showtime = await Showtime.create({
      movie: movie._id,
      theater: theater._id,
      screenName: screenName || (theater.screens[0] && theater.screens[0].name) || 'Screen 1',
      format: format || movie.formats[0] || '2D',
      language: language || movie.language,
      date,
      time,
      startTime,
      rows: Number(rows) || 8,
      cols: Number(cols) || 12,
      tierPricing: tierPricing || { silver: 200, gold: 320, vip: 480 },
      bookedSeats: []
    });

    const populated = await Showtime.findById(showtime._id)
      .populate('movie', 'title slug posterUrl')
      .populate('theater', 'name city');

    return res.status(201).json({
      success: true,
      message: 'Showtime scheduled successfully.',
      showtime: populated
    });
  } catch (err) {
    return next(err);
  }
}

// DELETE /api/showtimes/:id (admin)
async function deleteShowtime(req, res, next) {
  try {
    const showtime = await Showtime.findByIdAndDelete(req.params.id);
    if (!showtime) {
      return res.status(404).json({ success: false, message: 'Showtime not found.' });
    }
    return res.json({ success: true, message: 'Showtime deleted.' });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getShowtimes,
  getShowtimeById,
  createShowtime,
  deleteShowtime
};
