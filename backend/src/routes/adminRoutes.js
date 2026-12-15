const express = require('express');
const { authenticate, requireAdmin } = require('../middleware/auth');
const {
  getStats, getUsers, updateUserRole, deleteUser, createAdminUser,
  getAdminDestinations, createDestination, updateDestination, deleteDestination,
  getAdminBookings, updateBookingStatus,
  getAdminReviews, deleteReview,
} = require('../controllers/adminController');

const router = express.Router();

// All admin routes require authentication + admin role
router.use(authenticate, requireAdmin);

// Dashboard
router.get('/stats', getStats);

// Users
router.get('/users', getUsers);
router.post('/users', createAdminUser);
router.patch('/users/:id/role', updateUserRole);
router.delete('/users/:id', deleteUser);

// Destinations
router.get('/destinations', getAdminDestinations);
router.post('/destinations', createDestination);
router.patch('/destinations/:id', updateDestination);
router.delete('/destinations/:id', deleteDestination);

// Bookings
router.get('/bookings', getAdminBookings);
router.patch('/bookings/:id/status', updateBookingStatus);

// Reviews
router.get('/reviews', getAdminReviews);
router.delete('/reviews/:id', deleteReview);

module.exports = router;
