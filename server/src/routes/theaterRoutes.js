const express = require('express');
const { getTheaters, createTheater } = require('../controllers/theaterController');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

router.get('/', getTheaters);
router.post('/', protect, adminOnly, createTheater);

module.exports = router;
