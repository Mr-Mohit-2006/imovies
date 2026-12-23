const Movie = require('../models/Movie');
const Showtime = require('../models/Showtime');

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// GET /api/movies
async function getMovies(req, res, next) {
  try {
    const { search, genre, language, status, featured, sort } = req.query;
    const query = {};

    if (status && ['now_showing', 'coming_soon'].includes(status)) {
      query.status = status;
    }
    if (featured === 'true') {
      query.featured = true;
    }
    if (genre && genre !== 'All') {
      query.genres = { $in: [new RegExp(`^${genre}$`, 'i')] };
    }
    if (language && language !== 'All') {
      query.language = new RegExp(`^${language}$`, 'i');
    }
    if (search && String(search).trim()) {
      const rx = new RegExp(String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      query.$or = [{ title: rx }, { tagline: rx }, { genres: rx }, { director: rx }, { language: rx }];
    }

    let sortSpec = { featured: -1, rating: -1, releaseDate: -1 };
    if (sort === 'rating') sortSpec = { rating: -1, votesCount: -1 };
    else if (sort === 'newest') sortSpec = { releaseDate: -1 };
    else if (sort === 'title') sortSpec = { title: 1 };

    const movies = await Movie.find(query).sort(sortSpec).lean();

    // Return available filter facets alongside movies
    const [genres, languages] = await Promise.all([
      Movie.distinct('genres'),
      Movie.distinct('language')
    ]);

    return res.json({
      success: true,
      count: movies.length,
      facets: {
        genres: genres.sort(),
        languages: languages.sort()
      },
      movies
    });
  } catch (err) {
    return next(err);
  }
}

// GET /api/movies/:idOrSlug
async function getMovieByIdOrSlug(req, res, next) {
  try {
    const param = req.params.idOrSlug;
    let movie = null;

    if (/^[0-9a-fA-F]{24}$/.test(param)) {
      movie = await Movie.findById(param).lean();
    }
    if (!movie) {
      movie = await Movie.findOne({ slug: param.toLowerCase() }).lean();
    }

    if (!movie) {
      return res.status(404).json({ success: false, message: 'Movie not found.' });
    }

    const showtimeDates = await Showtime.distinct('date', {
      movie: movie._id,
      startTime: { $gte: new Date(Date.now() - 3 * 60 * 60 * 1000) }
    });

    return res.json({
      success: true,
      movie,
      availableDates: showtimeDates.sort()
    });
  } catch (err) {
    return next(err);
  }
}

// POST /api/movies (admin)
async function createMovie(req, res, next) {
  try {
    const payload = { ...req.body };
    if (!payload.slug && payload.title) {
      payload.slug = slugify(payload.title);
    }
    if (typeof payload.genres === 'string') {
      payload.genres = payload.genres
        .split(',')
        .map((g) => g.trim())
        .filter(Boolean);
    }
    if (typeof payload.formats === 'string') {
      payload.formats = payload.formats
        .split(',')
        .map((f) => f.trim())
        .filter(Boolean);
    }

    const movie = await Movie.create(payload);
    return res.status(201).json({
      success: true,
      message: 'Movie added to catalog.',
      movie
    });
  } catch (err) {
    return next(err);
  }
}

// PUT /api/movies/:id (admin)
async function updateMovie(req, res, next) {
  try {
    const updates = { ...req.body };
    if (typeof updates.genres === 'string') {
      updates.genres = updates.genres
        .split(',')
        .map((g) => g.trim())
        .filter(Boolean);
    }
    if (typeof updates.formats === 'string') {
      updates.formats = updates.formats
        .split(',')
        .map((f) => f.trim())
        .filter(Boolean);
    }

    const movie = await Movie.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    });

    if (!movie) {
      return res.status(404).json({ success: false, message: 'Movie not found.' });
    }

    return res.json({
      success: true,
      message: 'Movie updated successfully.',
      movie
    });
  } catch (err) {
    return next(err);
  }
}

// DELETE /api/movies/:id (admin)
async function deleteMovie(req, res, next) {
  try {
    const movie = await Movie.findByIdAndDelete(req.params.id);
    if (!movie) {
      return res.status(404).json({ success: false, message: 'Movie not found.' });
    }
    await Showtime.deleteMany({ movie: movie._id });

    return res.json({
      success: true,
      message: 'Movie and its showtimes removed.'
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getMovies,
  getMovieByIdOrSlug,
  createMovie,
  updateMovie,
  deleteMovie
};
