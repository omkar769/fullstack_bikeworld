const express = require('express');
const rateLimit = require('express-rate-limit');
const { getContactInfo, submitContact } = require('../controllers/contactController');

const router = express.Router();

const contactRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      message: 'Too many inquiries submitted from this IP. Please try again after 15 minutes.'
    });
  }
});

router.get('/info', getContactInfo);
router.post('/', contactRateLimiter, submitContact);

module.exports = router;
