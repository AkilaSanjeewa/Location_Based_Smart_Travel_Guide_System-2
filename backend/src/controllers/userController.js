const { query } = require('../config/database');

/**
 * GET /api/users/profile
 */
const getProfile = async (req, res) => {
  try {
    const result = await query(
      `SELECT id, name, email, role, avatar_url, preferences, created_at FROM users WHERE id = $1`,
      [req.user.id]
    );
    res.json({ user: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch profile.' });
  }
};

/**
 * PATCH /api/users/profile
 */
const updateProfile = async (req, res) => {
  try {
    const { name, avatar_url, preferences } = req.body;
    const result = await query(
      `UPDATE users SET
        name = COALESCE($1, name),
        avatar_url = COALESCE($2, avatar_url),
        preferences = COALESCE($3, preferences),
        updated_at = NOW()
       WHERE id = $4
       RETURNING id, name, email, role, avatar_url, preferences`,
      [name, avatar_url, preferences ? JSON.stringify(preferences) : null, req.user.id]
    );
    res.json({ user: result.rows[0], message: 'Profile updated!' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update profile.' });
  }
};

/**
 * GET /api/users/bookmarks
 */
const getBookmarks = async (req, res) => {
  try {
    const result = await query(
      `SELECT d.id, d.name, d.slug, d.country, d.category, d.image_url,
              d.average_rating, d.total_reviews, d.short_description,
              d.entry_fee, d.currency, b.created_at as bookmarked_at
       FROM bookmarks b
       JOIN destinations d ON d.id = b.destination_id
       WHERE b.user_id = $1
       ORDER BY b.created_at DESC`,
      [req.user.id]
    );
    res.json({ bookmarks: result.rows });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch bookmarks.' });
  }
};

/**
 * GET /api/users/stats - User statistics dashboard
 */
const getUserStats = async (req, res) => {
  try {
    const userId = req.user.id;
    const [trips, bookmarks, reviews, bookings] = await Promise.all([
      query('SELECT COUNT(*) FROM trips WHERE user_id = $1', [userId]),
      query('SELECT COUNT(*) FROM bookmarks WHERE user_id = $1', [userId]),
      query('SELECT COUNT(*), AVG(rating) as avg_rating FROM reviews WHERE user_id = $1', [userId]),
      query('SELECT COUNT(*) FROM bookings WHERE user_id = $1', [userId]),
    ]);

    res.json({
      stats: {
        total_trips: parseInt(trips.rows[0].count),
        total_bookmarks: parseInt(bookmarks.rows[0].count),
        total_reviews: parseInt(reviews.rows[0].count),
        avg_review_rating: parseFloat(reviews.rows[0].avg_rating || 0).toFixed(1),
        total_bookings: parseInt(bookings.rows[0].count),
      },
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch user stats.' });
  }
};

module.exports = { getProfile, updateProfile, getBookmarks, getUserStats };
