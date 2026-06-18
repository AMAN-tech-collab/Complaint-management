/**
 * make_admin.js
 * Run this script to promote a user to admin in the database.
 * 
 * Usage:
 *   node make_admin.js <email>
 * 
 * Example:
 *   node make_admin.js admin@example.com
 */
require('dotenv').config();
const mysql = require('mysql2/promise');

const email = process.argv[2];

if (!email) {
  console.error('\n❌ Please provide an email address.');
  console.error('   Usage: node make_admin.js <email>');
  console.error('   Example: node make_admin.js admin@example.com\n');
  process.exit(1);
}

(async () => {
  const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'complaint_management',
    waitForConnections: true,
    connectionLimit: 5,
  });

  try {
    // Check if user exists
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);

    if (rows.length === 0) {
      console.error(`\n❌ No user found with email: ${email}`);
      console.error('   Please register this user first via the app.\n');
      process.exit(1);
    }

    const user = rows[0];
    
    if (user.role === 'admin') {
      console.log(`\n✅ User "${user.name}" (${email}) is already an admin!\n`);
      process.exit(0);
    }

    // Promote to admin
    await pool.query("UPDATE users SET role = 'admin' WHERE email = ?", [email]);

    console.log('\n🚀 ────────────────────────────────────────');
    console.log(`   ✅ Success! "${user.name}" is now an Admin.`);
    console.log(`   📧 Email: ${email}`);
    console.log(`   🔑 Role: user → admin`);
    console.log('   Login again to see the Admin Panel.');
    console.log('────────────────────────────────────────\n');
  } catch (err) {
    console.error('\n❌ Database error:', err.message, '\n');
    process.exit(1);
  } finally {
    await pool.end();
  }
})();
