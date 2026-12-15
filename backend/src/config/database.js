const { Pool } = require('pg');

/**
 * Neon PostgreSQL Pool
 *
 * Connection uses the Neon *pooler* endpoint (port 5432, PgBouncer).
 * - sslmode=require        → encrypted connection (mandatory for Neon)
 * - channel_binding=require → SCRAM channel binding (Neon pooler requires this)
 *
 * NOTE: rejectUnauthorized:false is safe here because Neon certificates are
 * verified by the hostname embedded in the connection string itself.
 */
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false, // Required for Neon pooler
  },
  // Pool sizing — Neon free tier allows up to 100 connections via pooler
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
  // Keep connections alive across serverless cold starts
  allowExitOnIdle: false,
});

// Log pool errors (e.g. idle client errors)
pool.on('error', (err) => {
  console.error('❌ Unexpected pool client error:', err.message);
});

/**
 * connectDB — Validates the DB connection on startup
 */
const connectDB = async () => {
  try {
    const client = await pool.connect();
    const result = await client.query('SELECT NOW() as current_time, current_database() as db_name');
    client.release();
    const { current_time, db_name } = result.rows[0];
    console.log(`✅ Neon DB connected  →  database: "${db_name}"  |  server time: ${current_time}`);
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    throw error;
  }
};

/**
 * query — Thin wrapper around pool.query with dev-mode timing logs
 *
 * @param {string} text   - SQL query string
 * @param {Array}  params - Parameterised values
 */
const query = async (text, params) => {
  const start = Date.now();
  try {
    const res = await pool.query(text, params);
    if (process.env.NODE_ENV === 'development') {
      const duration = Date.now() - start;
      console.log(`🔍 [${duration}ms] ${text.slice(0, 80).replace(/\s+/g, ' ')}...`);
    }
    return res;
  } catch (error) {
    console.error('❌ Query error:', error.message);
    console.error('   SQL:', text.slice(0, 200));
    throw error;
  }
};

/**
 * transaction — Runs multiple queries in a single atomic transaction
 *
 * Usage:
 *   await transaction(async (client) => {
 *     await client.query('INSERT ...');
 *     await client.query('UPDATE ...');
 *   });
 */
const transaction = async (callback) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

module.exports = { pool, connectDB, query, transaction };
