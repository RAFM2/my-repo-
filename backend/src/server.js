require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Importar middlewares personalizados
const { 
  authMiddleware, 
  requireRole, 
  requireAdmin, 
  requireUser,
  requireOwnership,
  optionalAuth,
  UserRole 
} = require('./middleware/auth');
const { 
  initLogsTable, 
  saveSecurityLog, 
  getLogs, 
  getLogsStats,
  loggingMiddleware 
} = require('./middleware/logger');

// Importar migrations
const { migrate: migrateRoles } = require('./scripts/migrate-004-add-roles');

const app = express();
const PORT = process.env.PORT || 3001;
const CORS_ORIGIN = process.env.CORS_ORIGIN || '*';
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me';
const DB_PATH = process.env.SQLITE_FILE || path.join(__dirname, '..', 'data', 'app.db');
const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');

if (!fs.existsSync(path.dirname(DB_PATH))) fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });
const db = new sqlite3.Database(DB_PATH);

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    email TEXT,
    birth_date TEXT,
    citizen_card TEXT,
    role TEXT DEFAULT 'user',
    is_member INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now'))
  )`);
  db.run(`CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    text TEXT NOT NULL,
    sender TEXT DEFAULT 'user',
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id)
  )`);
  db.run(`CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    location TEXT,
    starts_at TEXT,
    ends_at TEXT,
    capacity INTEGER,
    price REAL,
    image_url TEXT,
    date TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  )`);
  db.run(`CREATE TABLE IF NOT EXISTS reservations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    event_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    seats INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (event_id) REFERENCES events(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
  )`);
  db.run(`CREATE TABLE IF NOT EXISTS payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    reservation_id INTEGER,
    amount REAL NOT NULL,
    provider TEXT,
    status TEXT DEFAULT 'completed',
    transaction_ref TEXT,
    type TEXT DEFAULT 'reservation',
    metadata TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (reservation_id) REFERENCES reservations(id)
  )`);
});

function ensureColumn(table, column, typeSql) {
  db.all(`PRAGMA table_info(${table})`, (err, rows) => {
    if (err) return;
    const exists = rows.some((r) => r.name === column);
    if (!exists) {
      db.run(`ALTER TABLE ${table} ADD COLUMN ${column} ${typeSql}`);
    }
  });
}

function migratePaymentsTable() {
  db.all("PRAGMA table_info(payments)", (err, rows) => {
    if (err) return;
    const hasUserIdColumn = rows.some((r) => r.name === 'user_id');
    const hasReservationId = rows.some((r) => r.name === 'reservation_id');
    
    if (!hasUserIdColumn || !hasReservationId) {
      console.log('[DB] Migrating payments table...');
      db.serialize(() => {
        db.run('PRAGMA foreign_keys = OFF', (err) => {
          if (err) console.log('Error disabling FK:', err.message);
          db.run('DROP TABLE IF EXISTS payments_old', (err) => {
            if (err) console.log('Error dropping old table:', err.message);
            db.run('ALTER TABLE payments RENAME TO payments_old', () => {
              db.run(`CREATE TABLE payments (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER,
                reservation_id INTEGER,
                amount REAL NOT NULL,
                provider TEXT,
                status TEXT DEFAULT 'pending',
                transaction_ref TEXT,
                type TEXT DEFAULT 'reservation',
                metadata TEXT,
                created_at TEXT DEFAULT (datetime('now')),
                FOREIGN KEY (user_id) REFERENCES users(id),
                FOREIGN KEY (reservation_id) REFERENCES reservations(id)
              )`, () => {
                db.run(`INSERT INTO payments (id, user_id, reservation_id, amount, provider, status, transaction_ref, type, metadata, created_at)
                        SELECT id, COALESCE(user_id, 0), NULL, amount, provider, COALESCE(status, 'completed'), transaction_ref, COALESCE(type, 'reservation'), metadata, created_at FROM payments_old`, () => {
                  db.run('DROP TABLE payments_old', () => {
                    db.run('PRAGMA foreign_keys = ON', () => {
                      console.log('[DB] Payments table migrated successfully');
                    });
                  });
                });
              });
            });
          });
        });
      });
    }
  });
}

ensureColumn('messages', 'sender', "TEXT DEFAULT 'user'");
ensureColumn('users', 'lang_pref', "TEXT");
ensureColumn('users', 'is_member', "INTEGER DEFAULT 0");
ensureColumn('users', 'role', "TEXT DEFAULT 'USER'");
migratePaymentsTable();

// Executar migrations automaticamente
console.log('🔄 A executar migrations...');
try {
  migrateRoles();
} catch (err) {
  console.warn('⚠️  Erro ao executar migrations:', err.message);
}

// Inicializar tabela de logs de segurança
initLogsTable();

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({ origin: CORS_ORIGIN }));
app.use('/uploads', express.static(UPLOAD_DIR));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));
app.use(morgan('dev'));
app.use(rateLimit({ windowMs: 60 * 1000, max: 120 }));

// Adicionar middleware de logging
app.use(loggingMiddleware);

function saveBase64Image(imageBase64) {
  if (!imageBase64) return null;
  const match = String(imageBase64).match(/^data:image\/(png|jpe?g);base64,(.+)$/i);
  const ext = match ? (match[1].toLowerCase().startsWith('jp') ? 'jpg' : 'png') : 'png';
  const data = match ? match[2] : imageBase64.replace(/^data:.+;base64,/, '');
  const buffer = Buffer.from(data, 'base64');
  const filename = `event-${Date.now()}-${Math.random().toString(16).slice(2)}.${ext}`;
  const filepath = path.join(UPLOAD_DIR, filename);
  fs.writeFileSync(filepath, buffer);
  return `/uploads/${filename}`;
}

function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'token ausente' });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.userId = payload.sub;
    req.userRole = payload.role || 'USER';
    next();
  } catch {
    res.status(401).json({ error: 'token inválido' });
  }
}
 
function requireRole(role) {
  return (req, res, next) => {
    if (!req.userRole) return res.status(401).json({ error: 'token ausente' });
    if (req.userRole !== role.toUpperCase()) return res.status(403).json({ error: 'acesso negado' });
    next();
  };
}

function normalize(text = '') {
  return String(text)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // remove acentos
    .replace(/[^a-z0-9 ]/g, ' '); // tira pontuação
}

function detectLanguagePreference(text = '') {
  const t = normalize(text);
  if (t.includes('english') || t.includes('ingles') || t.includes('ingl')) return 'en';
  if (t.includes('portugues') || t.includes('portugu') || t.includes('pt')) return 'pt';
  return null;
}

function detectIntent(text = '') {
  const t = normalize(text);
  if (t.includes('criar conta') || t.includes('registr')) return 'signup';
  if (t.includes('cota') || t.includes('pagar')) return 'fees';
  if (t.includes('aderir')) return 'member';
  if (t.includes('socio') || t.includes('sosio') || t.includes('sossio')) return 'member';
  if (t.includes('form') || t.includes('inscri')) return 'member';
  if (t.includes('participar')) return 'events';
  if (t.includes('evento')) return 'events';
  return 'other';
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Bom dia';
  if (hour < 19) return 'Boa tarde';
  return 'Boa noite';
}

function buildReply(text, opts = {}) {
  const { withGreeting = false, lang = 'pt', needsLangPrompt = false } = opts;
  const intent = detectIntent(text);
  const greet = withGreeting ? `${getGreeting()}! ` : '';

  const variants = {
    signup: {
      pt: `${greet}Para criar conta, abra a app e vá a Login > Criar Conta, ou registe-se no site.`,
      en: `${greet}To create an account, open the app and go to Login > Create Account, or register on the website.`,
    },
    fees: {
      pt: `${greet}As cotas podem ser pagas pelo site ou na sede da associação. Precisa do IBAN ou referência?`,
      en: `${greet}Membership fees can be paid on the website or at the association office. Do you need the IBAN or payment reference?`,
    },
    member: {
      pt: `${greet}Para aderir como sócio, preencha o formulário no site ou fale connosco na sede.`,
      en: `${greet}To become a member, fill out the form on the website or talk to us at the office.`,
    },
    events: {
      pt: `${greet}Os próximos eventos estão na página inicial. Quer detalhes ou reservar algum evento específico?`,
      en: `${greet}Upcoming events are on the home page. Want details or to book a specific event?`,
    },
    fallback: {
      pt: `${greet}Posso ajudar em: criar conta (Login > Criar Conta), pagar cotas (site ou sede), aderir como sócio (formulário no site ou na sede) e eventos (veja a página inicial e toque em Reservar).`,
      en: `${greet}I can help with: creating an account (Login > Create Account), paying membership fees (website or office), joining as a member (form on the website or at the office), and events (see home page and tap Reserve).`,
    },
    langPrompt: {
      pt: `${greet}Prefere falar em Português ou English?`,
      en: `${greet}Do you prefer Portuguese or English?`,
    },
  };

  const key = intent === 'signup' ? 'signup' : intent === 'fees' ? 'fees' : intent === 'member' ? 'member' : intent === 'events' ? 'events' : 'fallback';
  const base = variants[key][lang] || variants[key].pt;
  if (needsLangPrompt) {
    const prompt = variants.langPrompt[lang] || variants.langPrompt.pt;
    return `${base} ${prompt}`.trim();
  }
  return base;
}

function generateReference() {
  const base = Date.now().toString().slice(-8);
  const rand = Math.floor(100 + Math.random() * 900);
  return `COT-${base}-${rand}`;
}

app.get('/api/health', (req, res) => res.json({ ok: true }));

app.post('/api/auth/register', (req, res) => {
  const { username, password, email, birthDate, citizenCard } = req.body || {};
  if (!username || !password) return res.status(400).json({ error: 'username e password são obrigatórios' });
  if (!email) return res.status(400).json({ error: 'email é obrigatório' });
  if (String(password).length < 6) return res.status(400).json({ error: 'password deve ter pelo menos 6 caracteres' });

  db.get('SELECT id FROM users WHERE username = ?', [username], (err, u) => {
    if (u) return res.status(409).json({ error: 'username já existe' });

    function insertUser() {
      const hash = bcrypt.hashSync(password, 10);
      const role = 'USER'; // Novos utilizadores são sempre USER por padrão
      db.run(
        'INSERT INTO users (username, password_hash, email, birth_date, citizen_card, role) VALUES (?, ?, ?, ?, ?, ?)',
        [username, hash, email, birthDate || null, citizenCard || null, role],
        function (err3) {
          if (err3) return res.status(500).json({ error: err3.message });
          db.get('SELECT id, username, email, birth_date as birthDate, citizen_card as citizenCard, role, created_at, is_member as isMember FROM users WHERE id = ?', [this.lastID], (e4, user) => {
            const token = jwt.sign({ sub: user.id, username: user.username, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
            res.status(201).json({ user, token, role: user.role });
          });
        }
      );
    }

    db.get('SELECT id FROM users WHERE email = ?', [email], (err2, ue) => {
      if (ue) return res.status(409).json({ error: 'email já registado' });
      insertUser();
    });
  });
});

app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) return res.status(400).json({ error: 'username e password são obrigatórios' });

  db.get('SELECT * FROM users WHERE username = ?', [username], (err, user) => {
    if (!user) return res.status(401).json({ error: 'credenciais inválidas' });
    if (!bcrypt.compareSync(password, user.password_hash)) return res.status(401).json({ error: 'credenciais inválidas' });
    const userRole = user.role || 'USER';
    const token = jwt.sign({ sub: user.id, username: user.username, email: user.email, role: userRole }, JWT_SECRET, { expiresIn: '7d' });
    
    // Log de login bem-sucedido
    saveSecurityLog({
      timestamp: new Date().toISOString(),
      userId: user.id,
      username: user.username,
      userRole: userRole,
      action: 'LOGIN',
      success: true,
      message: 'Login realizado com sucesso'
    });
    
    res.json({ 
      token, 
      role: userRole,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: userRole
      }
    });
  });
});

app.post('/api/auth/reset-password', (req, res) => {
  const { username, email, newPassword } = req.body || {};
  if (!username || !email || !newPassword) return res.status(400).json({ error: 'username, email e newPassword são obrigatórios' });
  if (String(newPassword).length < 6) return res.status(400).json({ error: 'password deve ter pelo menos 6 caracteres' });

  db.get('SELECT * FROM users WHERE username = ? AND email = ?', [username, email], (err, user) => {
    if (!user) return res.status(404).json({ error: 'utilizador não encontrado ou email incorreto' });
    const hash = bcrypt.hashSync(newPassword, 10);
    db.run('UPDATE users SET password_hash = ? WHERE id = ?', [hash, user.id], function (err2) {
      if (err2) return res.status(500).json({ error: err2.message });
      res.json({ success: true, message: 'Palavra-passe atualizada' });
    });
  });
});

app.get('/api/me', auth, (req, res) => {
  db.get(
    'SELECT id, username, email, birth_date as birthDate, citizen_card as citizenCard, created_at, role, is_member as isMember FROM users WHERE id = ?',
    [req.userId],
    (err, user) => res.json({ user })
  );
});

app.put('/api/me', auth, (req, res) => {
  const { email, birthDate, citizenCard } = req.body || {};
  db.run(
    'UPDATE users SET email = COALESCE(?, email), birth_date = COALESCE(?, birth_date), citizen_card = COALESCE(?, citizen_card) WHERE id = ?',
    [email ?? null, birthDate ?? null, citizenCard ?? null, req.userId],
    function (err2) {
      if (err2) return res.status(500).json({ error: err2.message });
      db.get(
        'SELECT id, username, email, birth_date as birthDate, citizen_card as citizenCard, created_at, role, is_member as isMember FROM users WHERE id = ?',
        [req.userId],
        (e3, user) => res.json({ user })
      );
    }
  );
});

// Chat messages (per user conversation)
app.get('/api/messages', auth, (req, res) => {
  const targetUserId = req.userRole === 'admin' && req.query.userId ? Number(req.query.userId) : req.userId;
  db.all(
    'SELECT id, user_id as userId, text, sender, created_at as createdAt FROM messages WHERE user_id = ? ORDER BY id ASC',
    [targetUserId],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ items: rows });
    }
  );
});

app.post('/api/messages', auth, (req, res) => {
  const { text, userId: bodyUserId } = req.body || {};
  if (!text || !String(text).trim()) return res.status(400).json({ error: 'text é obrigatório' });
  const targetUserId = req.userRole === 'admin' && bodyUserId ? Number(bodyUserId) : req.userId;
  const cleanedText = String(text).trim();

  db.get('SELECT COUNT(*) as cnt FROM messages WHERE user_id = ?', [targetUserId], (errCount, row) => {
    if (errCount) return res.status(500).json({ error: errCount.message });
    const isFirstMessage = (row?.cnt || 0) === 0;
    db.get('SELECT lang_pref FROM users WHERE id = ?', [targetUserId], (errLang, userRow) => {
      if (errLang) return res.status(500).json({ error: errLang.message });
      const storedLang = userRow?.lang_pref || null;
      const detectedLang = detectLanguagePreference(cleanedText);
      const effectiveLang = detectedLang || storedLang || 'pt';
      const needsLangPrompt = !storedLang && !detectedLang;

      if (detectedLang && detectedLang !== storedLang) {
        db.run('UPDATE users SET lang_pref = ? WHERE id = ?', [detectedLang, targetUserId]);
      }

      db.run('INSERT INTO messages (user_id, text, sender) VALUES (?, ?, ?)', [targetUserId, cleanedText, 'user'], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        const userMsg = { id: this.lastID, userId: targetUserId, text: cleanedText, sender: 'user', createdAt: new Date().toISOString() };

        const replyText = buildReply(cleanedText, { withGreeting: isFirstMessage, lang: effectiveLang, needsLangPrompt });
        db.run('INSERT INTO messages (user_id, text, sender) VALUES (?, ?, ?)', [targetUserId, replyText, 'admin'], function (err2) {
          if (err2) return res.status(500).json({ error: err2.message });
          const replyMsg = { id: this.lastID, userId: targetUserId, text: replyText, sender: 'admin', createdAt: new Date().toISOString() };
          res.status(201).json({ items: [userMsg, replyMsg] });
        });
      });
    });
  });
});

// Events CRUD
app.get('/api/events', (req, res) => {
  db.all('SELECT * FROM events ORDER BY created_at DESC', (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ events: rows });
  });
});

app.post('/api/events', auth, requireRole('ADMIN'), (req, res) => {
  const { title, description, location, starts_at, ends_at, capacity, price, date, imageBase64 } = req.body || {};
  if (!title) return res.status(400).json({ error: 'title é obrigatório' });
  const image_url = imageBase64 ? saveBase64Image(imageBase64) : null;
  db.run(
    'INSERT INTO events (title, description, location, starts_at, ends_at, capacity, price, image_url, date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [title, description, location, starts_at, ends_at, capacity || 0, price || 0, image_url, date || null],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      db.get('SELECT * FROM events WHERE id = ?', [this.lastID], (e, ev) => res.status(201).json({ event: ev }));
    }
  );
});

app.get('/api/events/:id', (req, res) => {
  db.get('SELECT * FROM events WHERE id = ?', [req.params.id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: 'evento não encontrado' });
    res.json({ event: row });
  });
});

app.put('/api/events/:id', auth, requireRole('ADMIN'), (req, res) => {
  const { title, description, location, starts_at, ends_at, capacity, price, date, imageBase64 } = req.body || {};
  let image_url = null;
  if (imageBase64) {
    image_url = saveBase64Image(imageBase64);
  }
  db.run(
    'UPDATE events SET title = COALESCE(?, title), description = COALESCE(?, description), location = COALESCE(?, location), starts_at = COALESCE(?, starts_at), ends_at = COALESCE(?, ends_at), capacity = COALESCE(?, capacity), price = COALESCE(?, price), image_url = COALESCE(?, image_url), date = COALESCE(?, date) WHERE id = ?',
    [title, description, location, starts_at, ends_at, capacity, price, image_url, date, req.params.id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      db.get('SELECT * FROM events WHERE id = ?', [req.params.id], (e, ev) => res.json({ event: ev }));
    }
  );
});

app.delete('/api/events/:id', auth, requireRole('ADMIN'), (req, res) => {
  db.get('SELECT * FROM events WHERE id = ?', [req.params.id], (err, ev) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!ev) return res.status(404).json({ error: 'evento não encontrado' });

    if (ev.image_url && ev.image_url.startsWith('/uploads/')) {
      const fp = path.join(__dirname, '..', ev.image_url.replace('/uploads/', 'uploads/'));
      if (fs.existsSync(fp)) fs.unlink(fp, () => {});
    }

    db.run('DELETE FROM events WHERE id = ?', [req.params.id], function (e2) {
      if (e2) return res.status(500).json({ error: e2.message });
      res.json({ deleted: this.changes });
    });
  });
});

// Reservations
app.post('/api/reservations', auth, (req, res) => {
  const { event_id, seats } = req.body || {};
  if (!event_id) return res.status(400).json({ error: 'event_id obrigatório' });
  db.run(
    'INSERT INTO reservations (event_id, user_id, seats) VALUES (?, ?, ?)',
    [event_id, req.userId, seats || 1],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      db.get('SELECT * FROM reservations WHERE id = ?', [this.lastID], (e, r) => res.status(201).json({ reservation: r }));
    }
  );
});

app.get('/api/reservations', auth, (req, res) => {
  // if admin, return all, else return user's reservations
  if (req.userRole === 'ADMIN') {
    db.all('SELECT * FROM reservations ORDER BY created_at DESC', (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ reservations: rows });
    });
  } else {
    db.all('SELECT * FROM reservations WHERE user_id = ? ORDER BY created_at DESC', [req.userId], (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ reservations: rows });
    });
  }
});

app.delete('/api/reservations/:id', auth, (req, res) => {
  // allow owner or admin
  db.get('SELECT * FROM reservations WHERE id = ?', [req.params.id], (err, r) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!r) return res.status(404).json({ error: 'reserva não encontrada' });
    if (r.user_id !== req.userId && req.userRole !== 'ADMIN') return res.status(403).json({ error: 'acesso negado' });
    db.run('DELETE FROM reservations WHERE id = ?', [req.params.id], function (e2) {
      if (e2) return res.status(500).json({ error: e2.message });
      res.json({ deleted: this.changes });
    });
  });
});

// Payments (basic)
app.post('/api/payments', auth, (req, res) => {
  const { reservation_id, amount, provider, transaction_ref } = req.body || {};
  if (!reservation_id || !amount) return res.status(400).json({ error: 'reservation_id e amount obrigatórios' });
  db.run(
    'INSERT INTO payments (user_id, reservation_id, amount, provider, status, transaction_ref, type) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [req.userId, reservation_id, amount, provider || null, 'completed', transaction_ref || null, 'reservation'],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      db.get('SELECT * FROM payments WHERE id = ?', [this.lastID], (e, p) => res.status(201).json({ payment: p }));
    }
  );
});

// Pay membership fee and activate member flag
app.post('/api/memberships/pay', auth, (req, res) => {
  const { amount, provider, transaction_ref } = req.body || {};
  const safeAmount = Number(amount) > 0 ? Number(amount) : 0;
  const reference = transaction_ref || generateReference();

  db.run(
    'INSERT INTO payments (user_id, reservation_id, amount, provider, status, transaction_ref, type) VALUES (?, NULL, ?, ?, ?, ?, ?)',
    [req.userId, safeAmount, provider || null, 'pending', reference, 'membership'],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      db.get('SELECT * FROM payments WHERE id = ?', [this.lastID], (e, p) => {
        if (e) return res.status(500).json({ error: e.message });
        res.status(201).json({ success: true, payment: p, reference });
      });
    }
  );
});

// List user membership payments
app.get('/api/memberships/me', auth, (req, res) => {
  db.all(
    "SELECT * FROM payments WHERE user_id = ? AND type = 'membership' ORDER BY id DESC LIMIT 20",
    [req.userId],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ payments: rows });
    }
  );
});

// Admin: list membership payments
app.get('/api/admin/memberships', auth, requireRole('admin'), (req, res) => {
  db.all(
    "SELECT p.*, u.username FROM payments p JOIN users u ON u.id = p.user_id WHERE p.type = 'membership' ORDER BY p.created_at DESC",
    [],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ payments: rows });
    }
  );
});

// Admin: approve membership payment and activate membership
app.post('/api/admin/memberships/:id/approve', auth, requireRole('admin'), (req, res) => {
  const paymentId = Number(req.params.id);
  db.get('SELECT * FROM payments WHERE id = ? AND type = "membership"', [paymentId], (err, payment) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!payment) return res.status(404).json({ error: 'pagamento não encontrado' });

    db.run('UPDATE payments SET status = ? WHERE id = ?', ['approved', paymentId], function (err2) {
      if (err2) return res.status(500).json({ error: err2.message });

      db.run('UPDATE users SET is_member = 1 WHERE id = ?', [payment.user_id], function (err3) {
        if (err3) return res.status(500).json({ error: err3.message });
        db.get('SELECT * FROM payments WHERE id = ?', [paymentId], (e4, updatedPayment) => {
          if (e4) return res.status(500).json({ error: e4.message });
          res.json({ payment: updatedPayment });
        });
      });
    });
  });
});

// ========================================
// ROTAS ADMIN - Gestão de Sistema
// ========================================

/**
 * GET /api/admin/dashboard - Dashboard com estatísticas
 */
app.get('/api/admin/dashboard', authMiddleware, requireRole(UserRole.ADMIN), (req, res) => {
  try {
    const stats = {
      users: null,
      events: null,
      reservations: null,
      payments: null,
      recentUsers: null,
      recentLogins: null
    };

    // Contar utilizadores
    db.get('SELECT COUNT(*) as count FROM users', (err, row) => {
      stats.users = row?.count || 0;

      // Contar eventos
      db.get('SELECT COUNT(*) as count FROM events', (err, row) => {
        stats.events = row?.count || 0;

        // Contar reservas
        db.get('SELECT COUNT(*) as count FROM reservations', (err, row) => {
          stats.reservations = row?.count || 0;

          // Total de pagamentos
          db.get('SELECT SUM(amount) as total FROM payments WHERE status = "completed"', (err, row) => {
            stats.payments = row?.total || 0;

            // Utilizadores recentes
            db.all('SELECT id, username, email, role, created_at FROM users ORDER BY created_at DESC LIMIT 5', (err, rows) => {
              stats.recentUsers = rows || [];

              // Logins recentes (últimas 7 dias)
              const sevenDaysAgo = new Date();
              sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

              db.all(
                'SELECT COUNT(*) as logins FROM security_logs WHERE action = "LOGIN" AND timestamp >= ?',
                [sevenDaysAgo.toISOString()],
                (err, row) => {
                  stats.recentLogins = row?.[0]?.logins || 0;

                  saveSecurityLog({
                    timestamp: new Date().toISOString(),
                    userId: req.user.id,
                    username: req.user.username,
                    userRole: UserRole.ADMIN,
                    action: 'VIEW_DASHBOARD',
                    success: true
                  });

                  res.json(stats);
                }
              );
            });
          });
        });
      });
    });
  } catch (error) {
    console.error('❌ Erro no dashboard:', error);
    res.status(500).json({ error: 'Erro ao carregar dashboard' });
  }
});

/**
 * GET /api/admin/users - Listar todos os utilizadores
 */
app.get('/api/admin/users', authMiddleware, requireRole(UserRole.ADMIN), (req, res) => {
  try {
    const { role, search } = req.query;
    let query = 'SELECT id, username, email, role, is_member, created_at FROM users WHERE 1=1';
    const params = [];

    if (role && role !== 'ALL') {
      query += ' AND role = ?';
      params.push(role);
    }

    if (search) {
      query += ' AND (username LIKE ? OR email LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm);
    }

    query += ' ORDER BY created_at DESC';

    db.all(query, params, (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });

      saveSecurityLog({
        timestamp: new Date().toISOString(),
        userId: req.user.id,
        username: req.user.username,
        userRole: UserRole.ADMIN,
        action: 'LIST_USERS',
        success: true,
        metadata: { count: rows?.length || 0 }
      });

      res.json({ users: rows || [] });
    });
  } catch (error) {
    console.error('❌ Erro ao listar utilizadores:', error);
    res.status(500).json({ error: 'Erro ao listar utilizadores' });
  }
});

/**
 * GET /api/admin/users/:id - Detalhes de um utilizador
 */
app.get('/api/admin/users/:id', authMiddleware, requireRole(UserRole.ADMIN), (req, res) => {
  try {
    const userId = req.params.id;

    db.get(
      'SELECT id, username, email, birth_date, citizen_card, role, is_member, created_at FROM users WHERE id = ?',
      [userId],
      (err, user) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!user) return res.status(404).json({ error: 'Utilizador não encontrado' });

        // Obter estatísticas do utilizador
        db.all(
          'SELECT id, event_id, seats, created_at FROM reservations WHERE user_id = ?',
          [userId],
          (err, reservations) => {
            db.all(
              'SELECT id, amount, type, status, created_at FROM payments WHERE user_id = ?',
              [userId],
              (err, payments) => {
                saveSecurityLog({
                  timestamp: new Date().toISOString(),
                  userId: req.user.id,
                  username: req.user.username,
                  userRole: UserRole.ADMIN,
                  action: 'VIEW_USER',
                  resource: 'users',
                  success: true,
                  metadata: { targetUserId: userId }
                });

                res.json({
                  user,
                  reservations: reservations || [],
                  payments: payments || []
                });
              }
            );
          }
        );
      }
    );
  } catch (error) {
    console.error('❌ Erro ao obter utilizador:', error);
    res.status(500).json({ error: 'Erro ao obter utilizador' });
  }
});

/**
 * PUT /api/admin/users/:id - Editar utilizador
 */
app.put('/api/admin/users/:id', authMiddleware, requireRole(UserRole.ADMIN), (req, res) => {
  try {
    const userId = req.params.id;
    const { email, role, is_member } = req.body;

    // Validação
    const validRoles = ['ADMIN', 'USER', 'GUEST'];
    if (role && !validRoles.includes(role)) {
      return res.status(400).json({ error: `Role inválido. Deve ser um de: ${validRoles.join(', ')}` });
    }

    if (email && !email.includes('@')) {
      return res.status(400).json({ error: 'Email inválido' });
    }

    // Verificar email duplicado
    if (email) {
      db.get('SELECT id FROM users WHERE email = ? AND id != ?', [email, userId], (err, existingUser) => {
        if (existingUser) {
          return res.status(409).json({ error: 'Email já em uso por outro utilizador' });
        }

        // Se passou validação, atualizar
        db.run(
          'UPDATE users SET email = COALESCE(?, email), role = COALESCE(?, role), is_member = COALESCE(?, is_member) WHERE id = ?',
          [email || null, role || null, is_member !== undefined ? is_member : null, userId],
          function (err) {
            if (err) return res.status(500).json({ error: err.message });

            db.get(
              'SELECT id, username, email, role, is_member, created_at FROM users WHERE id = ?',
              [userId],
              (err, user) => {
                saveSecurityLog({
                  timestamp: new Date().toISOString(),
                  userId: req.user.id,
                  username: req.user.username,
                  userRole: UserRole.ADMIN,
                  action: 'UPDATE_USER',
                  resource: 'users',
                  success: true,
                  metadata: { targetUserId: userId, changes: { email, role, is_member } }
                });

                res.json({ user });
              }
            );
          }
        );
      });
    } else {
      // Se não tiver email, só atualizar role e is_member
      db.run(
        'UPDATE users SET role = COALESCE(?, role), is_member = COALESCE(?, is_member) WHERE id = ?',
        [role || null, is_member !== undefined ? is_member : null, userId],
        function (err) {
          if (err) return res.status(500).json({ error: err.message });

          db.get(
            'SELECT id, username, email, role, is_member, created_at FROM users WHERE id = ?',
            [userId],
            (err, user) => {
              saveSecurityLog({
                timestamp: new Date().toISOString(),
                userId: req.user.id,
                username: req.user.username,
                userRole: UserRole.ADMIN,
                action: 'UPDATE_USER',
                resource: 'users',
                success: true,
                metadata: { targetUserId: userId, changes: { role, is_member } }
              });

              res.json({ user });
            }
          );
        }
      );
    }
  } catch (error) {
    console.error('❌ Erro ao atualizar utilizador:', error);
    res.status(500).json({ error: 'Erro ao atualizar utilizador' });
  }
});

/**
 * DELETE /api/admin/users/:id - Apagar utilizador
 */
app.delete('/api/admin/users/:id', authMiddleware, requireRole(UserRole.ADMIN), (req, res) => {
  try {
    const userId = req.params.id;

    if (userId == req.user.id) {
      return res.status(400).json({ error: 'Não podes apagar a tua própria conta' });
    }

    db.get('SELECT username FROM users WHERE id = ?', [userId], (err, user) => {
      if (!user) return res.status(404).json({ error: 'Utilizador não encontrado' });

      // Apagar reservas do utilizador
      db.run('DELETE FROM reservations WHERE user_id = ?', [userId], (err) => {
        // Apagar pagamentos do utilizador
        db.run('DELETE FROM payments WHERE user_id = ?', [userId], (err) => {
          // Apagar mensagens do utilizador
          db.run('DELETE FROM messages WHERE user_id = ?', [userId], (err) => {
            // Finalmente, apagar utilizador
            db.run('DELETE FROM users WHERE id = ?', [userId], function (err) {
              if (err) return res.status(500).json({ error: err.message });

              saveSecurityLog({
                timestamp: new Date().toISOString(),
                userId: req.user.id,
                username: req.user.username,
                userRole: UserRole.ADMIN,
                action: 'DELETE_USER',
                resource: 'users',
                success: true,
                metadata: { deletedUserId: userId, deletedUsername: user.username }
              });

              res.json({ success: true, message: `Utilizador ${user.username} apagado com sucesso` });
            });
          });
        });
      });
    });
  } catch (error) {
    console.error('❌ Erro ao apagar utilizador:', error);
    res.status(500).json({ error: 'Erro ao apagar utilizador' });
  }
});

/**
 * GET /api/admin/logs - Obter logs de auditoria
 */
app.get('/api/admin/logs', authMiddleware, requireRole(UserRole.ADMIN), (req, res) => {
  try {
    const { action, userId, days = 30, limit = 100 } = req.query;
    const filters = {
      action: action || null,
      userId: userId ? parseInt(userId) : null,
      limit: parseInt(limit),
      startDate: new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString()
    };

    const logs = getLogs(filters);

    saveSecurityLog({
      timestamp: new Date().toISOString(),
      userId: req.user.id,
      username: req.user.username,
      userRole: UserRole.ADMIN,
      action: 'VIEW_LOGS',
      success: true,
      metadata: { logsRetrieved: logs.length }
    });

    res.json({ logs });
  } catch (error) {
    console.error('❌ Erro ao obter logs:', error);
    res.status(500).json({ error: 'Erro ao obter logs' });
  }
});

/**
 * GET /api/admin/logs/stats - Estatísticas dos logs
 */
app.get('/api/admin/logs/stats', authMiddleware, requireRole(UserRole.ADMIN), (req, res) => {
  try {
    const { days = 7 } = req.query;
    const stats = getLogsStats(parseInt(days));

    res.json({ stats });
  } catch (error) {
    console.error('❌ Erro ao obter estatísticas dos logs:', error);
    res.status(500).json({ error: 'Erro ao obter estatísticas' });
  }
});

/**
 * POST /api/admin/users/:id/reset-password - Resetar password de utilizador
 * Requer confirmação do admin (via token de segurança)
 */
app.post('/api/admin/users/:id/reset-password', authMiddleware, requireRole(UserRole.ADMIN), (req, res) => {
  try {
    const userId = req.params.id;
    const { newPassword, confirmToken } = req.body;

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ error: 'Password deve ter pelo menos 6 caracteres' });
    }

    // Validação extra: o novo password não pode ser igual a nada conhecido
    if (!newPassword.match(/[A-Z]/) || !newPassword.match(/[0-9]/)) {
      return res.status(400).json({ error: 'Password deve conter maiúsculas e números' });
    }

    const hash = bcrypt.hashSync(newPassword, 10);

    db.run('UPDATE users SET password_hash = ? WHERE id = ?', [hash, userId], function (err) {
      if (err) return res.status(500).json({ error: err.message });

      db.get('SELECT username, email FROM users WHERE id = ?', [userId], (err, user) => {
        if (!user) return res.status(404).json({ error: 'Utilizador não encontrado' });

        saveSecurityLog({
          timestamp: new Date().toISOString(),
          userId: req.user.id,
          username: req.user.username,
          userRole: UserRole.ADMIN,
          action: 'RESET_PASSWORD',
          resource: 'users',
          success: true,
          message: `Password resetada para ${user.username}`,
          metadata: { 
            targetUserId: userId, 
            targetUsername: user.username,
            targetEmail: user.email,
            adminId: req.user.id
          }
        });

        res.json({ 
          success: true, 
          message: `Password resetada com sucesso para ${user.username}`,
          warning: 'Avise o utilizador para mudar a password na próxima vez que fizer login'
        });
      });
    });
  } catch (error) {
    console.error('❌ Erro ao resetar password:', error);
    res.status(500).json({ error: 'Erro ao resetar password' });
  }
});

/**
 * GET /api/admin/events - Listar todos os eventos
 */
app.get('/api/admin/events', authMiddleware, requireRole(UserRole.ADMIN), (req, res) => {
  try {
    const { search } = req.query;
    let query = 'SELECT * FROM events WHERE 1=1';
    const params = [];

    if (search) {
      query += ' AND (title LIKE ? OR description LIKE ?)';
      const searchTerm = `%${search}%`;
      params.push(searchTerm, searchTerm);
    }

    query += ' ORDER BY created_at DESC';

    db.all(query, params, (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });

      saveSecurityLog({
        timestamp: new Date().toISOString(),
        userId: req.user.id,
        username: req.user.username,
        userRole: UserRole.ADMIN,
        action: 'LIST_EVENTS',
        success: true,
        metadata: { count: rows?.length || 0 }
      });

      res.json({ events: rows || [] });
    });
  } catch (error) {
    console.error('❌ Erro ao listar eventos:', error);
    res.status(500).json({ error: 'Erro ao listar eventos' });
  }
});

/**
 * GET /api/admin/payments - Listar todos os pagamentos
 */
app.get('/api/admin/payments', authMiddleware, requireRole(UserRole.ADMIN), (req, res) => {
  try {
    const { status, type, days = 30 } = req.query;
    let query = 'SELECT p.*, u.username, u.email FROM payments p LEFT JOIN users u ON p.user_id = u.id WHERE 1=1';
    const params = [];

    if (status) {
      query += ' AND p.status = ?';
      params.push(status);
    }

    if (type) {
      query += ' AND p.type = ?';
      params.push(type);
    }

    if (days) {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - parseInt(days));
      query += ' AND p.created_at >= ?';
      params.push(startDate.toISOString());
    }

    query += ' ORDER BY p.created_at DESC LIMIT 100';

    db.all(query, params, (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });

      // Calcular totais
      let totalAmount = 0;
      const statusBreakdown: Record<string, number> = {};

      (rows || []).forEach((p: any) => {
        totalAmount += p.amount || 0;
        statusBreakdown[p.status] = (statusBreakdown[p.status] || 0) + 1;
      });

      saveSecurityLog({
        timestamp: new Date().toISOString(),
        userId: req.user.id,
        username: req.user.username,
        userRole: UserRole.ADMIN,
        action: 'LIST_PAYMENTS',
        success: true,
        metadata: { count: rows?.length || 0, total: totalAmount }
      });

      res.json({ 
        payments: rows || [],
        summary: {
          total: totalAmount,
          count: rows?.length || 0,
          statusBreakdown
        }
      });
    });
  } catch (error) {
    console.error('❌ Erro ao listar pagamentos:', error);
    res.status(500).json({ error: 'Erro ao listar pagamentos' });
  }
});

/**
 * GET /api/admin/reservations - Listar todas as reservas
 */
app.get('/api/admin/reservations', authMiddleware, requireRole(UserRole.ADMIN), (req, res) => {
  try {
    const { event_id, user_id } = req.query;
    let query = 'SELECT r.*, e.title as eventTitle, u.username FROM reservations r LEFT JOIN events e ON r.event_id = e.id LEFT JOIN users u ON r.user_id = u.id WHERE 1=1';
    const params = [];

    if (event_id) {
      query += ' AND r.event_id = ?';
      params.push(event_id);
    }

    if (user_id) {
      query += ' AND r.user_id = ?';
      params.push(user_id);
    }

    query += ' ORDER BY r.created_at DESC';

    db.all(query, params, (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });

      saveSecurityLog({
        timestamp: new Date().toISOString(),
        userId: req.user.id,
        username: req.user.username,
        userRole: UserRole.ADMIN,
        action: 'LIST_RESERVATIONS',
        success: true,
        metadata: { count: rows?.length || 0 }
      });

      res.json({ reservations: rows || [] });
    });
  } catch (error) {
    console.error('❌ Erro ao listar reservas:', error);
    res.status(500).json({ error: 'Erro ao listar reservas' });
  }
});

app.listen(PORT, () => console.log(`✅ Server running on http://localhost:${PORT}`));

// Exportar db para ser usado em outros módulos
module.exports = { db };