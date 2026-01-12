require('dotenv').config();
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');

const DB_PATH = process.env.SQLITE_FILE || path.join(__dirname, '..', '..', 'data', 'app.db');
if (!fs.existsSync(path.dirname(DB_PATH))) fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
const db = new sqlite3.Database(DB_PATH);

const ADMIN_USER = process.env.ADMIN_USER || 'admin';
const ADMIN_PASS = process.env.ADMIN_PASS || null;

if (!ADMIN_PASS) {
  console.error('Provide ADMIN_PASS environment variable to create admin user');
  process.exit(1);
}

(async () => {
  try {
    const hash = bcrypt.hashSync(ADMIN_PASS, 10);
    // create admin user if not exists
    db.get('SELECT id FROM users WHERE username = ?', [ADMIN_USER], (err, row) => {
      if (err) {
        console.error(err);
        process.exit(1);
      }
      if (row) {
        console.log('admin user already exists');
        process.exit(0);
      }
      db.run('INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)', [ADMIN_USER, hash, 'admin'], function (e) {
        if (e) {
          console.error('failed to create admin:', e);
          process.exit(1);
        }
        console.log('admin user created');
        process.exit(0);
      });
    });
  } catch (e) {
    console.error('create admin failed', e);
    process.exit(1);
  }
})();
