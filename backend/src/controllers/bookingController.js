const { query } = require('../config/database');

/**
 * GET /api/bookings - Get all bookings for the authenticated user
 */
const getBookings = async (req, res) => {
  try {
    const { status } = req.query;
    const params = [req.user.id];
    let statusFilter = '';

    if (status) {
      params.push(status);
      statusFilter = `AND b.status = $${params.length}`;
    }

    const result = await query(
      `SELECT b.*, d.name as destination_name, d.image_url, d.country
       FROM bookings b
       JOIN destinations d ON d.id = b.destination_id
       WHERE b.user_id = $1 ${statusFilter}
       ORDER BY b.created_at DESC`,
      params
    );
    res.json({ bookings: result.rows, total: result.rows.length });
  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({ error: 'Failed to fetch bookings.' });
  }
};

/**
 * GET /api/bookings/:id - Get a single booking by ID
 */
const getBooking = async (req, res) => {
  try {
    const result = await query(
      `SELECT b.*, d.name as destination_name, d.image_url, d.country, d.latitude, d.longitude
       FROM bookings b
       JOIN destinations d ON d.id = b.destination_id
       WHERE b.id = $1 AND b.user_id = $2`,
      [req.params.id, req.user.id]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'Booking not found.' });
    res.json({ booking: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch booking.' });
  }
};

/**
 * POST /api/bookings - Create a new booking
 */
const createBooking = async (req, res) => {
  try {
    const { destination_id, trip_id, check_in, check_out, travelers = 1, notes } = req.body;

    // Validate dates
    if (!destination_id || !check_in || !check_out) {
      return res.status(400).json({ error: 'destination_id, check_in and check_out are required.' });
    }
    if (new Date(check_in) >= new Date(check_out)) {
      return res.status(400).json({ error: 'check_out must be after check_in.' });
    }
    if (new Date(check_in) < new Date().setHours(0, 0, 0, 0)) {
      return res.status(400).json({ error: 'check_in cannot be in the past.' });
    }

    // Get destination entry fee for cost calculation
    const dest = await query('SELECT entry_fee, currency FROM destinations WHERE id = $1 AND is_active = true', [destination_id]);
    if (!dest.rows.length) return res.status(404).json({ error: 'Destination not found.' });

    const { entry_fee, currency } = dest.rows[0];
    const days = Math.ceil((new Date(check_out) - new Date(check_in)) / (1000 * 60 * 60 * 24));
    const total_cost = days * parseInt(travelers) * parseFloat(entry_fee || 0);

    const result = await query(
      `INSERT INTO bookings (user_id, destination_id, trip_id, check_in, check_out, travelers, total_cost, currency, notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
      [req.user.id, destination_id, trip_id || null, check_in, check_out, parseInt(travelers), total_cost, currency, notes || null]
    );

    res.status(201).json({ booking: result.rows[0], message: '🎉 Booking created successfully!' });
  } catch (error) {
    console.error('Booking error:', error);
    res.status(500).json({ error: 'Failed to create booking.' });
  }
};

/**
 * PATCH /api/bookings/:id/status - Update booking status
 */
const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'confirmed', 'cancelled', 'completed'];

    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({ error: `Status must be one of: ${validStatuses.join(', ')}` });
    }

    const result = await query(
      `UPDATE bookings SET status = $1, updated_at = NOW()
       WHERE id = $2 AND user_id = $3 RETURNING *`,
      [status, req.params.id, req.user.id]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'Booking not found.' });
    res.json({ booking: result.rows[0], message: `Booking status updated to "${status}".` });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update booking.' });
  }
};

/**
 * DELETE /api/bookings/:id - Cancel and delete a pending booking
 */
const deleteBooking = async (req, res) => {
  try {
    // Only allow deletion of bookings that are still pending
    const existing = await query(
      'SELECT id, status FROM bookings WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.id]
    );
    if (!existing.rows.length) return res.status(404).json({ error: 'Booking not found.' });

    const { status } = existing.rows[0];
    if (status === 'completed') {
      return res.status(400).json({ error: 'Cannot delete a completed booking.' });
    }

    await query('DELETE FROM bookings WHERE id = $1 AND user_id = $2', [req.params.id, req.user.id]);
    res.json({ message: 'Booking cancelled and removed successfully.' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete booking.' });
  }
};

module.exports = { getBookings, getBooking, createBooking, updateBookingStatus, deleteBooking };

