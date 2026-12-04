const express = require('express');
const {
  getBikes,
  searchBikes,
  getBikeById,
  createBike,
  updateBike,
  deleteBike
} = require('../controllers/bikeController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();

// IMPORTANT: /search must be registered before /:id
router.get('/search', searchBikes);
router.get('/', getBikes);
router.get('/:id', getBikeById);

// Admin-protected bike management endpoints
router.post('/', protect, adminOnly, createBike);
router.put('/:id', protect, adminOnly, updateBike);
router.delete('/:id', protect, adminOnly, deleteBike);

module.exports = router;
