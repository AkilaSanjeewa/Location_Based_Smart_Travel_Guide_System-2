const express = require('express');
const {
  getRecommendations, generateItinerary,
  calculateBudget, getSimilarDestinations, getTrending
} = require('../controllers/smartController');
const { authenticate, optionalAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/recommendations', optionalAuth, getRecommendations);
router.get('/trending', getTrending);
router.get('/similar/:id', getSimilarDestinations);
router.get('/budget-calculator', calculateBudget);
router.post('/trip-planner', authenticate, generateItinerary);

module.exports = router;
