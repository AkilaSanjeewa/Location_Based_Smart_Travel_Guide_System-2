const { query } = require('../config/database');

/**
 * GET /api/trips - User's trips
 */
const getTrips = async (req, res) => {
  try {
    const result = await query(
      `SELECT * FROM trips WHERE user_id = $1 ORDER BY created_at DESC`,
      [req.user.id]
    );
    res.json({ trips: result.rows });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch trips.' });
  }
};

/**
 * GET /api/trips/:id
 */
const getTrip = async (req, res) => {
  try {
    const result = await query(
      'SELECT * FROM trips WHERE id = $1 AND (user_id = $2 OR is_public = true)',
      [req.params.id, req.user?.id]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'Trip not found.' });
    res.json({ trip: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch trip.' });
  }
};

/**
 * POST /api/trips
 */
const createTrip = async (req, res) => {
  try {
    const {
      title, description, start_date, end_date,
      total_budget, currency = 'USD', destinations = [], itinerary = [], notes, is_public = false,
    } = req.body;

    const result = await query(
      `INSERT INTO trips (user_id, title, description, start_date, end_date,
        total_budget, currency, destinations, itinerary, notes, is_public)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
      [
        req.user.id, title, description, start_date, end_date,
        total_budget, currency, JSON.stringify(destinations),
        JSON.stringify(itinerary), notes, is_public,
      ]
    );

    res.status(201).json({ trip: result.rows[0], message: '✈️ Trip created successfully!' });
  } catch (error) {
    console.error('Create trip error:', error);
    res.status(500).json({ error: 'Failed to create trip.' });
  }
};

/**
 * PUT /api/trips/:id
 */
const updateTrip = async (req, res) => {
  try {
    const {
      title, description, start_date, end_date, status,
      total_budget, currency, destinations, itinerary, notes, is_public,
    } = req.body;

    const result = await query(
      `UPDATE trips SET
        title = COALESCE($1, title),
        description = COALESCE($2, description),
        start_date = COALESCE($3, start_date),
        end_date = COALESCE($4, end_date),
        status = COALESCE($5, status),
        total_budget = COALESCE($6, total_budget),
        currency = COALESCE($7, currency),
        destinations = COALESCE($8, destinations),
        itinerary = COALESCE($9, itinerary),
        notes = COALESCE($10, notes),
        is_public = COALESCE($11, is_public),
        updated_at = NOW()
       WHERE id = $12 AND user_id = $13 RETURNING *`,
      [
        title, description, start_date, end_date, status,
        total_budget, currency,
        destinations ? JSON.stringify(destinations) : null,
        itinerary ? JSON.stringify(itinerary) : null,
        notes, is_public, req.params.id, req.user.id,
      ]
    );

    if (!result.rows.length) return res.status(404).json({ error: 'Trip not found or unauthorized.' });
    res.json({ trip: result.rows[0], message: 'Trip updated!' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update trip.' });
  }
};

/**
 * DELETE /api/trips/:id
 */
const deleteTrip = async (req, res) => {
  try {
    const result = await query(
      'DELETE FROM trips WHERE id = $1 AND user_id = $2 RETURNING id',
      [req.params.id, req.user.id]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'Trip not found or unauthorized.' });
    res.json({ message: 'Trip deleted successfully.' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete trip.' });
  }
};

module.exports = { getTrips, getTrip, createTrip, updateTrip, deleteTrip };
