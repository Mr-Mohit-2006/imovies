const mongoose = require('mongoose');

const showtimeSchema = new mongoose.Schema(
  {
    movie: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Movie',
      required: true,
      index: true
    },
    theater: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Theater',
      required: true,
      index: true
    },
    screenName: {
      type: String,
      required: true,
      trim: true
    },
    format: {
      type: String,
      default: '2D',
      trim: true
    },
    language: {
      type: String,
      default: 'English',
      trim: true
    },
    date: {
      type: String,
      required: true,
      index: true // YYYY-MM-DD
    },
    time: {
      type: String,
      required: true // e.g., "19:30"
    },
    startTime: {
      type: Date,
      required: true,
      index: true
    },
    rows: {
      type: Number,
      default: 8,
      min: 4,
      max: 14
    },
    cols: {
      type: Number,
      default: 12,
      min: 6,
      max: 18
    },
    tierPricing: {
      silver: { type: Number, required: true, default: 200 },
      gold: { type: Number, required: true, default: 320 },
      vip: { type: Number, required: true, default: 480 }
    },
    bookedSeats: {
      type: [String],
      default: []
    }
  },
  { timestamps: true }
);

showtimeSchema.index({ movie: 1, date: 1, startTime: 1 });
showtimeSchema.index({ theater: 1, date: 1 });

showtimeSchema.virtual('totalSeats').get(function totalSeats() {
  return this.rows * this.cols;
});

showtimeSchema.virtual('availableSeatsCount').get(function availableSeatsCount() {
  return Math.max(0, this.rows * this.cols - this.bookedSeats.length);
});

showtimeSchema.set('toJSON', { virtuals: true });
showtimeSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Showtime', showtimeSchema);
