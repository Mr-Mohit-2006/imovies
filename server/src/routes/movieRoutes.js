const express = require('express');
const {
  getMovies,
  getMovieByIdOrSlug,
  createMovie,
  updateMovie,
  deleteMovie
} = require('../controllers/movieController');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.get('/', getMovies);
router.get('/:idOrSlug', getMovieByIdOrSlug);
router.post('/', protect, adminOnly, createMovie);
router.put('/:id', protect, adminOnly, updateMovie);
router.delete('/:id', protect, adminOnly, deleteMovie);

module.exports = router;
