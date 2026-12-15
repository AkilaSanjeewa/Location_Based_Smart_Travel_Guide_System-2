const express = require('express');
const { getProfile, updateProfile, getBookmarks, getUserStats } = require('../controllers/userController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);
router.get('/profile', getProfile);
router.patch('/profile', updateProfile);
router.get('/bookmarks', getBookmarks);
router.get('/stats', getUserStats);

module.exports = router;
