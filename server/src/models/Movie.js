const mongoose = require('mongoose');

const castMemberSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true }
  },
  { _id: false }
);

const movieSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Movie title is required'],
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters']
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    tagline: {
      type: String,
      trim: true,
      default: ''
    },
    description: {
      type: String,
      required: [true, 'Synopsis is required'],
      trim: true
    },
    genres: {
      type: [String],
      required: true,
      validate: [(v) => Array.isArray(v) && v.length > 0, 'At least one genre is required']
    },
    language: {
      type: String,
      required: [true, 'Language is required'],
      trim: true
    },
    durationMins: {
      type: Number,
      required: [true, 'Duration is required'],
      min: [30, 'Duration must be at least 30 minutes']
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 10
    },
    votesCount: {
      type: Number,
      default: 0,
      min: 0
    },
    ageRating: {
      type: String,
      enum: ['U', 'UA', 'A', 'PG', 'PG-13', 'R'],
      default: 'UA'
    },
    releaseDate: {
      type: Date,
      required: true
    },
    posterUrl: {
      type: String,
      required: true,
      trim: true
    },
    backdropUrl: {
      type: String,
      trim: true,
      default: ''
    },
    trailerUrl: {
      type: String,
      trim: true,
      default: ''
    },
    director: {
      type: String,
      trim: true,
      default: ''
    },
    cast: {
      type: [castMemberSchema],
      default: []
    },
    formats: {
      type: [String],
      default: ['2D']
    },
    status: {
      type: String,
      enum: ['now_showing', 'coming_soon'],
      default: 'now_showing'
    },
    featured: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

movieSchema.index({ status: 1, featured: -1, releaseDate: -1 });
movieSchema.index({ title: 'text', description: 'text', genres: 'text' });

module.exports = mongoose.model('Movie', movieSchema);
