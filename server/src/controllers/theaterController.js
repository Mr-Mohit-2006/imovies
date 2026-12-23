const Theater = require('../models/Theater');

// GET /api/theaters
async function getTheaters(req, res, next) {
  try {
    const { city } = req.query;
    const query = {};
    if (city && city !== 'All') {
      query.city = new RegExp(`^${city}$`, 'i');
    }

    const [theaters, cities] = await Promise.all([
      Theater.find(query).sort({ city: 1, name: 1 }).lean(),
      Theater.distinct('city')
    ]);

    return res.json({
      success: true,
      count: theaters.length,
      cities: cities.sort(),
      theaters
    });
  } catch (err) {
    return next(err);
  }
}

// POST /api/theaters (admin)
async function createTheater(req, res, next) {
  try {
    const theater = await Theater.create(req.body);
    return res.status(201).json({
      success: true,
      message: 'Theater created successfully.',
      theater
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getTheaters, createTheater };
