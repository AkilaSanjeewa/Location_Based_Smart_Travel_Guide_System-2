const express = require('express');
const { getDestinationReviews, createReview, updateReview, deleteReview } = require('../controllers/reviewController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/destination/:destinationId', getDestinationReviews);
router.post('/', authenticate, createReview);
router.put('/:id', authenticate, updateReview);
router.delete('/:id', authenticate, deleteReview);

module.exports = router;
