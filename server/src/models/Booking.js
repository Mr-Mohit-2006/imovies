const mongoose = require('mongoose');

const bookedSeatSchema = new mongoose.Schema(
  {
    seatId: { type: String, required: true },
    tier: { type: String, enum: ['silver', 'gold', 'vip'], required: true },
    price: { type: Number, required: true }
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    bookingCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      index: true
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    showtime: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Showtime',
      required: true,
      index: true
    },
    movie: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Movie',
      required: true
    },
    theater: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Theater',
      required: true
    },
    screenName: { type: String, required: true },
    format: { type: String, default: '2D' },
    language: { type: String, default: 'English' },
    showDate: { type: String, required: true },
    showTime: { type: String, required: true },
    seats: {
      type: [bookedSeatSchema],
      required: true,
      validate: [(v) => Array.isArray(v) && v.length > 0, 'At least one seat is required']
    },
    subtotal: { type: Number, required: true },
    convenienceFee: { type: Number, required: true, default: 0 },
    totalAmount: { type: Number, required: true },
    paymentMethod: {
      type: String,
      enum: ['card', 'upi', 'wallet'],
      default: 'upi'
    },
    paymentStatus: {
      type: String,
      enum: ['paid', 'refunded'],
      default: 'paid'
    },
    status: {
      type: String,
      enum: ['confirmed', 'cancelled'],
      default: 'confirmed'
    },
    cancelledAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

bookingSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('Booking', bookingSchema);
