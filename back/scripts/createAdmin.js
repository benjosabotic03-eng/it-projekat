const bcrypt = require('bcrypt');
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

async function createAdmin() {
  try {
    console.log('=== Create Admin User ===');

    const args = process.argv.slice(2);

    if (args.length !== 3) {
      console.log('Example: npm run create-admin admin admin@example.com password123\n');
      process.exit(1);
    }

    const [username, email, password] = args;

    if (!username || !email || !password) {
      console.log('All fields are required');
      process.exit(1);
    }

    if (password.length < 6) {
      console.log('Password must be at least 6 characters');
      process.exit(1);
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      console.log('Please enter a valid email address');
      process.exit(1);
    }

    const existingUser = await pool.query(
      'SELECT id FROM users WHERE username = $1 OR email = $2',
      [username, email]
    );

    if (existingUser.rows.length > 0) {
      console.log('Username or email already exists');
      process.exit(1);
    }

    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const result = await pool.query(
      'INSERT INTO users (username, email, password_hash, is_admin) VALUES ($1, $2, $3, $4) RETURNING id, username, email',
      [username, email, hashedPassword, true]
    );

    const user = result.rows[0];

    console.log('\nAdmin user created successfully!');
    console.log(`User ID: ${user.id}`);
    console.log(`Username: ${user.username}`);
    console.log(`Email: ${user.email}`);
    console.log(`Admin: Yes\n`);

  } catch (error) {
    console.error('Error creating admin user:', error.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

createAdmin();