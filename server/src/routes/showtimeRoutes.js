const express = require('express');
const {
  getShowtimes,
  getShowtimeById,
  createShowtime,
  deleteShowtime
} = require('../controllers/showtimeController');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.get('/', getShowtimes);
router.get('/:id', getShowtimeById);
router.post('/', protect, adminOnly, createShowtime);
router.delete('/:id', protect, adminOnly, deleteShowtime);

module.exports = router;
