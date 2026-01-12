require('dotenv').config();
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const DB_PATH = process.env.SQLITE_FILE || path.join(__dirname, '..', '..', 'data', 'app.db');
if (!fs.existsSync(path.dirname(DB_PATH))) fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
const db = new sqlite3.Database(DB_PATH);

function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, (err) => (err ? reject(err) : resolve()));
  });
}

async function ensureColumn(table, name, typeSql) {
  const rows = await new Promise((resolve, reject) => {
    db.all(`PRAGMA table_info(${table});`, (err, data) => (err ? reject(err) : resolve(data)));
  });
  const has = rows && rows.some((r) => r.name === name);
  if (!has) {
    await run(`ALTER TABLE ${table} ADD COLUMN ${name} ${typeSql};`);
    console.log(`Added column ${name} on ${table}`);
  }
}

(async () => {
  try {
    // Ensure required columns
    await ensureColumn('users', 'role', "TEXT DEFAULT 'user'");

    // Create events table
    await run(`CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      location TEXT,
      starts_at TEXT,
      ends_at TEXT,
      capacity INTEGER DEFAULT 0,
      price REAL DEFAULT 0,
      image_url TEXT,
      date TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );`);
    await ensureColumn('events', 'image_url', 'TEXT');
    await ensureColumn('events', 'date', 'TEXT');

    // Create reservations table
    await run(`CREATE TABLE IF NOT EXISTS reservations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_id INTEGER NOT NULL,
      user_id INTEGER NOT NULL,
      seats INTEGER DEFAULT 1,
      status TEXT DEFAULT 'pending',
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY(event_id) REFERENCES events(id),
      FOREIGN KEY(user_id) REFERENCES users(id)
    );`);

    // Create payments table
    await run(`CREATE TABLE IF NOT EXISTS payments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      reservation_id INTEGER NOT NULL,
      amount REAL NOT NULL,
      provider TEXT,
      status TEXT DEFAULT 'pending',
      transaction_ref TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY(reservation_id) REFERENCES reservations(id)
    );`);

    console.log('✅ Domain migration complete');
    process.exit(0);
  } catch (e) {
    console.error('Domain migration failed:', e);
    process.exit(1);
  }
})();
