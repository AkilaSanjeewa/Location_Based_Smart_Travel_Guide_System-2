const { query } = require('../config/database');

/**
 * GET /api/destinations - List with filters, search, pagination
 */
const getDestinations = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      search = '',
      category,
      country,
      featured,
      sort = 'average_rating',
    } = req.query;

    const offset = (page - 1) * limit;
    const params = [];
    const conditions = ['is_active = true'];

    if (search) {
      params.push(`%${search}%`);
      conditions.push(`(name ILIKE $${params.length} OR country ILIKE $${params.length} OR description ILIKE $${params.length})`);
    }
    if (category) {
      params.push(category);
      conditions.push(`category = $${params.length}`);
    }
    if (country) {
      params.push(country);
      conditions.push(`country = $${params.length}`);
    }
    if (featured === 'true') {
      conditions.push(`is_featured = true`);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const sortMap = {
      rating: 'average_rating DESC',
      reviews: 'total_reviews DESC',
      name: 'name ASC',
      newest: 'created_at DESC',
      fee: 'entry_fee ASC',
    };
    const orderBy = sortMap[sort] || 'average_rating DESC';

    params.push(limit, offset);
    const dataQuery = `
      SELECT id, name, slug, country, region, category, short_description,
             image_url, latitude, longitude, average_rating, total_reviews,
             best_season, entry_fee, currency, tags, highlights, is_featured
      FROM destinations
      ${whereClause}
      ORDER BY ${orderBy}
      LIMIT $${params.length - 1} OFFSET $${params.length}
    `;

    const countQuery = `SELECT COUNT(*) FROM destinations ${whereClause}`;
    const countParams = params.slice(0, -2);

    const [data, count] = await Promise.all([
      query(dataQuery, params),
      query(countQuery, countParams),
    ]);

    res.json({
      destinations: data.rows,
      pagination: {
        total: parseInt(count.rows[0].count),
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(count.rows[0].count / limit),
      },
    });
  } catch (error) {
    console.error('Get destinations error:', error);
    res.status(500).json({ error: 'Failed to fetch destinations.' });
  }
};

/**
 * GET /api/destinations/:slug
 */
const getDestination = async (req, res) => {
  try {
    const { slug } = req.params;
    const result = await query('SELECT * FROM destinations WHERE slug = $1 AND is_active = true', [slug]);

    if (!result.rows.length) {
      return res.status(404).json({ error: 'Destination not found.' });
    }

    const destination = result.rows[0];

    // Fetch recent reviews
    const reviews = await query(
      `SELECT r.*, u.name as user_name, u.avatar_url
       FROM reviews r
       JOIN users u ON u.id = r.user_id
       WHERE r.destination_id = $1
       ORDER BY r.created_at DESC LIMIT 5`,
      [destination.id]
    );

    res.json({ destination: { ...destination, recent_reviews: reviews.rows } });
  } catch (error) {
    console.error('Get destination error:', error);
    res.status(500).json({ error: 'Failed to fetch destination.' });
  }
};

/**
 * GET /api/destinations/categories/list
 */
const getCategories = async (req, res) => {
  try {
    const result = await query(
      `SELECT category, COUNT(*) as count FROM destinations
       WHERE is_active = true GROUP BY category ORDER BY count DESC`
    );
    res.json({ categories: result.rows });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch categories.' });
  }
};

/**
 * GET /api/destinations/countries/list
 */
const getCountries = async (req, res) => {
  try {
    const result = await query(
      `SELECT DISTINCT country FROM destinations WHERE is_active = true ORDER BY country`
    );
    res.json({ countries: result.rows.map((r) => r.country) });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch countries.' });
  }
};

/**
 * POST /api/destinations/:id/bookmark
 */
const toggleBookmark = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const existing = await query(
      'SELECT id FROM bookmarks WHERE user_id = $1 AND destination_id = $2',
      [userId, id]
    );

    if (existing.rows.length) {
      await query('DELETE FROM bookmarks WHERE user_id = $1 AND destination_id = $2', [userId, id]);
      return res.json({ bookmarked: false, message: 'Bookmark removed.' });
    }

    await query(
      'INSERT INTO bookmarks (user_id, destination_id) VALUES ($1, $2)',
      [userId, id]
    );
    res.json({ bookmarked: true, message: 'Destination bookmarked! ❤️' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to toggle bookmark.' });
  }
};

module.exports = { getDestinations, getDestination, getCategories, getCountries, toggleBookmark };
