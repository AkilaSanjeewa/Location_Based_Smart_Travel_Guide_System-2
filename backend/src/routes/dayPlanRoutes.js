const express = require('express');
const { getDayPlan } = require('../controllers/dayPlanController');
const router = express.Router();

// GET /api/day-plan  — returns the curated one-day Polonnaruwa journey plan
router.get('/', getDayPlan);

module.exports = router;
