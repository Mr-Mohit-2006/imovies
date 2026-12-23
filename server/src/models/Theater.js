const mongoose = require('mongoose');

const screenSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    format: { type: String, default: '2D' },
    rows: { type: Number, required: true, default: 8, min: 4, max: 14 },
    cols: { type: Number, required: true, default: 12, min: 6, max: 18 }
  },
  { _id: false }
);

const theaterSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Theater name is required'],
      trim: true
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
      index: true
    },
    address: {
      type: String,
      required: [true, 'Address is required'],
      trim: true
    },
    amenities: {
      type: [String],
      default: ['Dolby Atmos', 'Recliner Seats', 'Food Court', 'Parking']
    },
    screens: {
      type: [screenSchema],
      default: []
    }
  },
  { timestamps: true }
);

theaterSchema.index({ city: 1, name: 1 });

module.exports = mongoose.model('Theater', theaterSchema);
