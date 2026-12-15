const express = require('express');
const {
  getDestinations, getDestination, getCategories,
  getCountries, toggleBookmark
} = require('../controllers/destinationController');
const { authenticate, optionalAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/', optionalAuth, getDestinations);
router.get('/categories/list', getCategories);
router.get('/countries/list', getCountries);
router.get('/:slug', optionalAuth, getDestination);
router.post('/:id/bookmark', authenticate, toggleBookmark);

module.exports = router;
