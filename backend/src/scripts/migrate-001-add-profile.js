require('dotenv').config();
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const DB_PATH = process.env.SQLITE_FILE || path.join(__dirname, '..', '..', 'data', 'app.db');
if (!fs.existsSync(path.dirname(DB_PATH))) fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
const db = new sqlite3.Database(DB_PATH);

function addColumnIfMissing(table, column, type) {
  return new Promise((resolve, reject) => {
    db.all(`PRAGMA table_info(${table});`, (err, rows) => {
      if (err) return reject(err);
    const exists = rows.some(r => r.name === column);
      if (exists) return resolve('exists');
      db.run(`ALTER TABLE ${table} ADD COLUMN ${column} ${type};`, (err2) => {
        if (err2) return reject(err2);
        resolve('added');
      });
    });
  });
}

(async () => {
  try {
    await addColumnIfMissing('users', 'email', 'TEXT');
    await addColumnIfMissing('users', 'birth_date', 'TEXT');
    await addColumnIfMissing('users', 'citizen_card', 'TEXT');
    console.log('✅ Migration complete');
    process.exit(0);
  } catch (e) {
    console.error('Migration failed:', e);
    process.exit(1);
  }
})();