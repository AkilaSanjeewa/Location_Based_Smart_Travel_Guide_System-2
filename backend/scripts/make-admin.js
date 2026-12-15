/**
 * Usage:  node scripts/make-admin.js <email>
 * Example: node scripts/make-admin.js admin@tourism.com
 *
 * If the user doesn't exist it creates one with a default password.
 * Change the password immediately after.
 */
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const bcrypt = require('bcryptjs');
const { connectDB, query } = require('../src/config/database');

const run = async () => {
  await connectDB();

  const email = process.argv[2];
  if (!email) {
    console.error('❌ Usage: node scripts/make-admin.js <email>');
    process.exit(1);
  }

  // Check if user exists
  const existing = await query('SELECT id, name, role FROM users WHERE email = $1', [email.toLowerCase()]);

  if (existing.rows.length) {
    // Promote existing user
    await query(`UPDATE users SET role='admin', updated_at=NOW() WHERE email=$1`, [email.toLowerCase()]);
    console.log(`✅ Promoted ${existing.rows[0].name} (${email}) to admin`);
  } else {
    // Create new admin user
    const defaultPassword = 'Admin@123!';
    const hash = await bcrypt.hash(defaultPassword, 12);
    const r = await query(
      `INSERT INTO users (name, email, password_hash, role) VALUES ($1,$2,$3,'admin') RETURNING id, name, email`,
      ['Admin', email.toLowerCase(), hash]
    );
    console.log(`✅ Created admin user: ${r.rows[0].name} (${email})`);
    console.log(`🔑 Default password: ${defaultPassword}  ← Change this immediately!`);
  }

  process.exit(0);
};

run().catch((err) => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});
