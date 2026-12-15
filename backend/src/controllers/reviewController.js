const { query } = require('../config/database');

/**
 * GET /api/reviews/destination/:destinationId
 */
const getDestinationReviews = async (req, res) => {
  try {
    const { destinationId } = req.params;
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const result = await query(
      `SELECT r.*, u.name as user_name, u.avatar_url
       FROM reviews r
       JOIN users u ON u.id = r.user_id
       WHERE r.destination_id = $1
       ORDER BY r.created_at DESC
       LIMIT $2 OFFSET $3`,
      [destinationId, limit, offset]
    );

    const count = await query(
      'SELECT COUNT(*), AVG(rating) as avg_rating FROM reviews WHERE destination_id = $1',
      [destinationId]
    );

    res.json({
      reviews: result.rows,
      stats: {
        total: parseInt(count.rows[0].count),
        averageRating: parseFloat(count.rows[0].avg_rating || 0).toFixed(1),
      },
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch reviews.' });
  }
};

/**
 * POST /api/reviews
 */
const createReview = async (req, res) => {
  try {
    const { destination_id, rating, title, content, visit_date } = req.body;

    // Check for existing review
    const existing = await query(
      'SELECT id FROM reviews WHERE user_id = $1 AND destination_id = $2',
      [req.user.id, destination_id]
    );
    if (existing.rows.length) {
      return res.status(409).json({ error: 'You have already reviewed this destination. Edit your existing review.' });
    }

    const result = await query(
      `INSERT INTO reviews (user_id, destination_id, rating, title, content, visit_date)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
      [req.user.id, destination_id, rating, title, content, visit_date]
    );

    // Update destination aggregated rating
    await query(
      `UPDATE destinations SET
        average_rating = (SELECT AVG(rating) FROM reviews WHERE destination_id = $1),
        total_reviews = (SELECT COUNT(*) FROM reviews WHERE destination_id = $1),
        updated_at = NOW()
       WHERE id = $1`,
      [destination_id]
    );

    res.status(201).json({ review: result.rows[0], message: '⭐ Review posted! Thank you!' });
  } catch (error) {
    console.error('Create review error:', error);
    res.status(500).json({ error: 'Failed to post review.' });
  }
};

/**
 * PUT /api/reviews/:id
 */
const updateReview = async (req, res) => {
  try {
    const { rating, title, content, visit_date } = req.body;

    const result = await query(
      `UPDATE reviews SET
        rating = COALESCE($1, rating),
        title = COALESCE($2, title),
        content = COALESCE($3, content),
        visit_date = COALESCE($4, visit_date),
        updated_at = NOW()
       WHERE id = $5 AND user_id = $6 RETURNING *`,
      [rating, title, content, visit_date, req.params.id, req.user.id]
    );

    if (!result.rows.length) return res.status(404).json({ error: 'Review not found or unauthorized.' });

    // Recalculate destination rating
    const review = result.rows[0];
    await query(
      `UPDATE destinations SET
        average_rating = (SELECT AVG(rating) FROM reviews WHERE destination_id = $1),
        updated_at = NOW()
       WHERE id = $1`,
      [review.destination_id]
    );

    res.json({ review: result.rows[0], message: 'Review updated!' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update review.' });
  }
};

/**
 * DELETE /api/reviews/:id
 */
const deleteReview = async (req, res) => {
  try {
    const result = await query(
      'DELETE FROM reviews WHERE id = $1 AND user_id = $2 RETURNING destination_id',
      [req.params.id, req.user.id]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'Review not found or unauthorized.' });

    // Recalculate destination rating
    await query(
      `UPDATE destinations SET
        average_rating = COALESCE((SELECT AVG(rating) FROM reviews WHERE destination_id = $1), 0),
        total_reviews = (SELECT COUNT(*) FROM reviews WHERE destination_id = $1),
        updated_at = NOW()
       WHERE id = $1`,
      [result.rows[0].destination_id]
    );

    res.json({ message: 'Review deleted.' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete review.' });
  }
};

module.exports = { getDestinationReviews, createReview, updateReview, deleteReview };
