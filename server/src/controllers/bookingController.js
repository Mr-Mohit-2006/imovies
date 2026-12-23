const Booking = require('../models/Booking');
const Showtime = require('../models/Showtime');
const {
  calculateSeatPrice,
  calculateBookingTotals,
  generateBookingCode
} = require('../utils/seatPricing');
const {
  isSeatLockedByOther,
  releaseBookedSeatsFromLocks,
  broadcastShowtimeState
} = require('../utils/socket');

// POST /api/bookings
async function createBooking(req, res, next) {
  try {
    const { showtimeId, seats, paymentMethod = 'upi' } = req.body;

    if (!showtimeId || !Array.isArray(seats) || seats.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Showtime and at least one seat are required.'
      });
    }

    if (seats.length > 10) {
      return res.status(400).json({
        success: false,
        message: 'You can book up to 10 seats in a single reservation.'
      });
    }

    const validPaymentMethods = ['card', 'upi', 'wallet'];
    const safePaymentMethod = validPaymentMethods.includes(paymentMethod) ? paymentMethod : 'upi';

    const showtime = await Showtime.findById(showtimeId)
      .populate('movie', 'title slug posterUrl durationMins ageRating')
      .populate('theater', 'name city address');

    if (!showtime) {
      return res.status(404).json({ success: false, message: 'Showtime not found.' });
    }

    // Deduplicate, validate, and compute server-authoritative pricing
    const uniqueSeatIds = [...new Set(seats.map((s) => String(s).trim().toUpperCase()))];
    const pricedSeats = [];
    for (const seatId of uniqueSeatIds) {
      const priced = calculateSeatPrice(seatId, showtime);
      if (!priced) {
        return res.status(400).json({
          success: false,
          message: `Invalid seat identifier: ${seatId}`
        });
      }
      if (isSeatLockedByOther(showtime._id, priced.seatId, req.user._id)) {
        return res.status(409).json({
          success: false,
          message: `Seat ${priced.seatId} is currently held by another viewer. Please pick another seat.`
        });
      }
      pricedSeats.push(priced);
    }

    const seatIds = pricedSeats.map((s) => s.seatId);

    // Atomically reserve seats only if none of them are already booked
    const updatedShowtime = await Showtime.findOneAndUpdate(
      {
        _id: showtime._id,
        bookedSeats: { $nin: seatIds }
      },
      {
        $addToSet: { bookedSeats: { $each: seatIds } }
      },
      { new: true }
    );

    if (!updatedShowtime) {
      return res.status(409).json({
        success: false,
        message: 'One or more selected seats were just booked by another user. Please refresh your selection.'
      });
    }

    const { subtotal, convenienceFee, totalAmount } = calculateBookingTotals(pricedSeats);

    // Generate a unique human-friendly booking reference
    let bookingCode = generateBookingCode();
    let tries = 0;
    while (tries < 5 && (await Booking.exists({ bookingCode }))) {
      bookingCode = generateBookingCode();
      tries += 1;
    }

    let booking;
    try {
      booking = await Booking.create({
        bookingCode,
        user: req.user._id,
        showtime: showtime._id,
        movie: showtime.movie._id,
        theater: showtime.theater._id,
        screenName: showtime.screenName,
        format: showtime.format,
        language: showtime.language,
        showDate: showtime.date,
        showTime: showtime.time,
        seats: pricedSeats,
        subtotal,
        convenienceFee,
        totalAmount,
        paymentMethod: safePaymentMethod,
        paymentStatus: 'paid',
        status: 'confirmed'
      });
    } catch (createErr) {
      // Roll back seat reservation if booking document write fails
      await Showtime.findByIdAndUpdate(showtime._id, {
        $pull: { bookedSeats: { $in: seatIds } }
      });
      throw createErr;
    }

    releaseBookedSeatsFromLocks(showtime._id, seatIds);
    await broadcastShowtimeState(showtime._id);

    const populated = await Booking.findById(booking._id)
      .populate('movie', 'title slug posterUrl durationMins ageRating language')
      .populate('theater', 'name city address')
      .lean();

    return res.status(201).json({
      success: true,
      message: `Booking confirmed! Reference: ${bookingCode}`,
      booking: populated
    });
  } catch (err) {
    return next(err);
  }
}

// GET /api/bookings/my
async function getMyBookings(req, res, next) {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('movie', 'title slug posterUrl durationMins ageRating language')
      .populate('theater', 'name city address')
      .sort({ createdAt: -1 })
      .lean();

    return res.json({
      success: true,
      count: bookings.length,
      bookings
    });
  } catch (err) {
    return next(err);
  }
}

// GET /api/bookings/:id
async function getBookingById(req, res, next) {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('movie', 'title slug posterUrl durationMins ageRating language')
      .populate('theater', 'name city address')
      .populate('user', 'name email')
      .lean();

    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    const isOwner = booking.user && String(booking.user._id) === String(req.user._id);
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'You are not authorized to view this booking.' });
    }

    return res.json({ success: true, booking });
  } catch (err) {
    return next(err);
  }
}

// PATCH /api/bookings/:id/cancel
async function cancelBooking(req, res, next) {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found.' });
    }

    const isOwner = String(booking.user) === String(req.user._id);
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to cancel this booking.' });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({ success: false, message: 'This booking is already cancelled.' });
    }

    booking.status = 'cancelled';
    booking.paymentStatus = 'refunded';
    booking.cancelledAt = new Date();
    await booking.save();

    const seatIds = booking.seats.map((s) => s.seatId);
    await Showtime.findByIdAndUpdate(booking.showtime, {
      $pull: { bookedSeats: { $in: seatIds } }
    });

    await broadcastShowtimeState(booking.showtime);

    const populated = await Booking.findById(booking._id)
      .populate('movie', 'title slug posterUrl durationMins ageRating language')
      .populate('theater', 'name city address')
      .lean();

    return res.json({
      success: true,
      message: 'Booking cancelled and seats released. Refund initiated.',
      booking: populated
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createBooking,
  getMyBookings,
  getBookingById,
  cancelBooking
};
