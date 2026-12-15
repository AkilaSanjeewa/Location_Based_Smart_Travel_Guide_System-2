const { query } = require('../config/database');
const bcrypt = require('bcryptjs');

// ── Dashboard Stats ─────────────────────────────────────────────────────────
const getStats = async (req, res) => {
  try {
    const [users, destinations, bookings, reviews, revenue] = await Promise.all([
      query(`SELECT COUNT(*) as total,
               COUNT(*) FILTER (WHERE role='admin') as admins,
               COUNT(*) FILTER (WHERE role='guide') as guides,
               COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '7 days') as new_this_week
             FROM users`),
      query(`SELECT COUNT(*) as total,
               COUNT(*) FILTER (WHERE is_featured=true) as featured,
               COUNT(*) FILTER (WHERE is_active=true) as active,
               COUNT(*) FILTER (WHERE category='heritage') as heritage,
               COUNT(*) FILTER (WHERE category='wildlife') as wildlife,
               COUNT(*) FILTER (WHERE category='nature') as nature
             FROM destinations`),
      query(`SELECT COUNT(*) as total,
               COUNT(*) FILTER (WHERE status='pending') as pending,
               COUNT(*) FILTER (WHERE status='confirmed') as confirmed,
               COUNT(*) FILTER (WHERE status='completed') as completed,
               COUNT(*) FILTER (WHERE status='cancelled') as cancelled,
               COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '7 days') as new_this_week
             FROM bookings`),
      query(`SELECT COUNT(*) as total,
               ROUND(AVG(rating),2) as avg_rating
             FROM reviews`),
      query(`SELECT COALESCE(SUM(total_price),0) as total FROM bookings WHERE status='completed'`),
    ]);

    res.json({
      success: true,
      stats: {
        users: users.rows[0],
        destinations: destinations.rows[0],
        bookings: bookings.rows[0],
        reviews: reviews.rows[0],
        revenue: revenue.rows[0],
      },
    });
  } catch (err) {
    console.error('getStats error:', err);
    res.status(500).json({ error: 'Failed to load stats' });
  }
};

// ── User Management ─────────────────────────────────────────────────────────
const getUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, search = '', role = '' } = req.query;
    const offset = (page - 1) * limit;
    const conditions = [];
    const params = [];
    let i = 1;

    if (search) { conditions.push(`(name ILIKE $${i} OR email ILIKE $${i})`); params.push(`%${search}%`); i++; }
    if (role)   { conditions.push(`role = $${i}`); params.push(role); i++; }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const [rows, count] = await Promise.all([
      query(`SELECT id,name,email,role,avatar_url,created_at FROM users ${where} ORDER BY created_at DESC LIMIT $${i} OFFSET $${i+1}`, [...params, limit, offset]),
      query(`SELECT COUNT(*) as total FROM users ${where}`, params),
    ]);
    res.json({ success: true, users: rows.rows, total: parseInt(count.rows[0].total), page: +page, limit: +limit });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load users' });
  }
};

const updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;
    if (!['traveler','guide','admin'].includes(role)) return res.status(400).json({ error: 'Invalid role' });
    if (id === req.user.id) return res.status(400).json({ error: 'Cannot change your own role' });
    const r = await query(`UPDATE users SET role=$1, updated_at=NOW() WHERE id=$2 RETURNING id,name,email,role`, [role, id]);
    if (!r.rows.length) return res.status(404).json({ error: 'User not found' });
    res.json({ success: true, user: r.rows[0] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update role' });
  }
};

const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    if (id === req.user.id) return res.status(400).json({ error: 'Cannot delete yourself' });
    const r = await query(`DELETE FROM users WHERE id=$1 RETURNING id`, [id]);
    if (!r.rows.length) return res.status(404).json({ error: 'User not found' });
    res.json({ success: true, message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete user' });
  }
};

const createAdminUser = async (req, res) => {
  try {
    const { name, email, password, role = 'admin' } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'name, email, password required' });
    const hash = await bcrypt.hash(password, 12);
    const r = await query(
      `INSERT INTO users (name,email,password_hash,role) VALUES ($1,$2,$3,$4) RETURNING id,name,email,role`,
      [name, email, hash, role]
    );
    res.status(201).json({ success: true, user: r.rows[0] });
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ error: 'Email already exists' });
    res.status(500).json({ error: 'Failed to create user' });
  }
};

// ── Destination Management ──────────────────────────────────────────────────
const getAdminDestinations = async (req, res) => {
  try {
    const { page = 1, limit = 20, search = '', category = '' } = req.query;
    const offset = (page - 1) * limit;
    const conditions = [];
    const params = [];
    let i = 1;

    if (search)   { conditions.push(`(name ILIKE $${i} OR country ILIKE $${i})`); params.push(`%${search}%`); i++; }
    if (category) { conditions.push(`category = $${i}`); params.push(category); i++; }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const [rows, count] = await Promise.all([
      query(`SELECT id,name,slug,category,country,is_featured,is_active,average_rating,total_reviews,entry_fee,currency,created_at FROM destinations ${where} ORDER BY created_at DESC LIMIT $${i} OFFSET $${i+1}`, [...params, limit, offset]),
      query(`SELECT COUNT(*) as total FROM destinations ${where}`, params),
    ]);
    res.json({ success: true, destinations: rows.rows, total: parseInt(count.rows[0].total) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load destinations' });
  }
};

const createDestination = async (req, res) => {
  try {
    const { name,slug,country,region,category,description,short_description,image_url,gallery_urls,latitude,longitude,best_season,entry_fee,currency,tags,highlights,is_featured } = req.body;
    if (!name || !slug || !category) return res.status(400).json({ error: 'name, slug, category required' });
    const r = await query(
      `INSERT INTO destinations (name,slug,country,region,category,description,short_description,image_url,gallery_urls,latitude,longitude,best_season,entry_fee,currency,tags,highlights,is_featured)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17) RETURNING *`,
      [name,slug,country,region,category,description,short_description,image_url,
       JSON.stringify(gallery_urls||[]),latitude,longitude,best_season,entry_fee||0,currency||'USD',
       JSON.stringify(tags||[]),JSON.stringify(highlights||[]),is_featured||false]
    );
    res.status(201).json({ success: true, destination: r.rows[0] });
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ error: 'Slug already exists' });
    res.status(500).json({ error: 'Failed to create destination' });
  }
};

const updateDestination = async (req, res) => {
  try {
    const { id } = req.params;
    const fields = req.body;
    const updates = [];
    const params = [];
    let i = 1;

    const allowed = ['name','country','region','category','description','short_description','image_url','best_season','entry_fee','is_featured','is_active'];
    for (const key of allowed) {
      if (fields[key] !== undefined) {
        updates.push(`${key}=$${i++}`);
        params.push(fields[key]);
      }
    }
    if (!updates.length) return res.status(400).json({ error: 'No fields to update' });
    updates.push(`updated_at=NOW()`);
    params.push(id);

    const r = await query(`UPDATE destinations SET ${updates.join(',')} WHERE id=$${i} RETURNING id,name,is_featured,is_active`, params);
    if (!r.rows.length) return res.status(404).json({ error: 'Destination not found' });
    res.json({ success: true, destination: r.rows[0] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update destination' });
  }
};

const deleteDestination = async (req, res) => {
  try {
    const { id } = req.params;
    const r = await query(`DELETE FROM destinations WHERE id=$1 RETURNING id,name`, [id]);
    if (!r.rows.length) return res.status(404).json({ error: 'Destination not found' });
    res.json({ success: true, message: `${r.rows[0].name} deleted` });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete destination' });
  }
};

// ── Booking Management ──────────────────────────────────────────────────────
const getAdminBookings = async (req, res) => {
  try {
    const { page = 1, limit = 20, status = '' } = req.query;
    const offset = (page - 1) * limit;
    const where = status ? `WHERE b.status=$1` : '';
    const params = status ? [status, limit, offset] : [limit, offset];
    const limitIdx = status ? 2 : 1;

    const [rows, count] = await Promise.all([
      query(`SELECT b.id,b.status,b.total_price,b.travel_date,b.guests,b.created_at,
               u.name as user_name, u.email as user_email,
               d.name as destination_name
             FROM bookings b
             JOIN users u ON u.id=b.user_id
             JOIN destinations d ON d.id=b.destination_id
             ${where} ORDER BY b.created_at DESC LIMIT $${limitIdx} OFFSET $${limitIdx+1}`,
        params),
      query(`SELECT COUNT(*) as total FROM bookings b ${where}`, status ? [status] : []),
    ]);
    res.json({ success: true, bookings: rows.rows, total: parseInt(count.rows[0].total) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load bookings' });
  }
};

const updateBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const valid = ['pending','confirmed','cancelled','completed'];
    if (!valid.includes(status)) return res.status(400).json({ error: 'Invalid status' });
    const r = await query(`UPDATE bookings SET status=$1, updated_at=NOW() WHERE id=$2 RETURNING id,status`, [status, id]);
    if (!r.rows.length) return res.status(404).json({ error: 'Booking not found' });
    res.json({ success: true, booking: r.rows[0] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update booking' });
  }
};

// ── Review Management ───────────────────────────────────────────────────────
const getAdminReviews = async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;
    const [rows, count] = await Promise.all([
      query(`SELECT r.id,r.rating,r.comment,r.created_at,
               u.name as user_name, d.name as destination_name
             FROM reviews r
             JOIN users u ON u.id=r.user_id
             JOIN destinations d ON d.id=r.destination_id
             ORDER BY r.created_at DESC LIMIT $1 OFFSET $2`, [limit, offset]),
      query(`SELECT COUNT(*) as total FROM reviews`),
    ]);
    res.json({ success: true, reviews: rows.rows, total: parseInt(count.rows[0].total) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load reviews' });
  }
};

const deleteReview = async (req, res) => {
  try {
    const { id } = req.params;
    const r = await query(`DELETE FROM reviews WHERE id=$1 RETURNING id`, [id]);
    if (!r.rows.length) return res.status(404).json({ error: 'Review not found' });
    res.json({ success: true, message: 'Review deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete review' });
  }
};

module.exports = { getStats, getUsers, updateUserRole, deleteUser, createAdminUser, getAdminDestinations, createDestination, updateDestination, deleteDestination, getAdminBookings, updateBookingStatus, getAdminReviews, deleteReview };
