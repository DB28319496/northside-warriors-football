const express = require('express');
const serverless = require('serverless-http');
const cors = require('cors');
const { createClient } = require('@libsql/client/http');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');

// ─── Database ───────────────────────────────────────────────────────────────
const db = createClient({
  url: process.env.TURSO_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

let dbInitialized = false;

async function initDB() {
  if (dbInitialized) return;
  await db.executeMultiple(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value TEXT
    );
    CREATE TABLE IF NOT EXISTS players (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL, number INTEGER, position TEXT, class_year INTEGER,
      height TEXT, weight INTEGER, age INTEGER, hometown TEXT,
      forty_yard REAL, shuttle REAL, three_cone_drill REAL, vertical REAL,
      broad_jump TEXT, bench_press INTEGER, squat INTEGER, power_clean INTEGER,
      track_100m REAL, track_200m REAL,
      gpa REAL, sat_score INTEGER, act_score INTEGER, core_gpa REAL,
      ncaa_eligible INTEGER DEFAULT 1, intended_major TEXT,
      highlight_link TEXT, highlight_note TEXT, coach_notes TEXT,
      photo_url TEXT, attributes TEXT, sort_order INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS coaches (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL, title TEXT, phone TEXT, email TEXT,
      description TEXT, photo_url TEXT, sort_order INTEGER DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS schedule (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      week INTEGER, game_date TEXT, opponent TEXT NOT NULL,
      location TEXT, result TEXT, season INTEGER
    );
    CREATE TABLE IF NOT EXISTS alumni (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL, position TEXT, grad_year INTEGER,
      photo_url TEXT, hometown TEXT,
      college TEXT, college_logo_url TEXT, scholarship_type TEXT,
      sport TEXT DEFAULT 'Football',
      major TEXT, achievements TEXT, highlight_link TEXT, notes TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );
  `);

  const settings = await db.execute('SELECT COUNT(*) as count FROM site_settings');
  if (settings.rows[0].count === 0) {
    const defaults = [
      ['team_name', 'Warriors'], ['school_name', 'Northside High School'],
      ['primary_color', '#1a1a2e'], ['accent_color', '#c8102e'], ['gold_color', '#d4af37'],
      ['school_address', '1234 Warrior Drive, Anytown, USA 12345'],
      ['athletic_dept_phone', '(555) 123-0000'],
      ['athletic_dept_email', 'athletics@northsidehs.edu'],
      ['team_record', '9-2'], ['team_season', '2025'], ['team_gpa', '3.2'],
      ['player_count', '85'], ['college_commits', '12'],
      ['program_description', 'Building champions on and off the field since 1985.'],
      ['logo_url', ''],
    ];
    for (const [key, value] of defaults) {
      await db.execute({ sql: 'INSERT INTO site_settings (key, value) VALUES (?, ?)', args: [key, value] });
    }
  }
  dbInitialized = true;
}

// ─── Auth Middleware ────────────────────────────────────────────────────────
function authMiddleware(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided' });
  }
  const token = header.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

// ─── Player formatter ───────────────────────────────────────────────────────
function formatPlayer(row) {
  return {
    id: row.id, name: row.name, number: row.number, position: row.position,
    classYear: row.class_year, height: row.height, weight: row.weight,
    age: row.age, hometown: row.hometown,
    fortyYard: row.forty_yard, shuttle: row.shuttle,
    threeConeDrill: row.three_cone_drill, vertical: row.vertical,
    broadJump: row.broad_jump, benchPress: row.bench_press,
    squat: row.squat, powerClean: row.power_clean,
    trackSpeed100m: row.track_100m, trackSpeed200m: row.track_200m,
    gpa: row.gpa, satScore: row.sat_score, actScore: row.act_score,
    coreGPA: row.core_gpa, ncaaEligible: row.ncaa_eligible === 1,
    intendedMajor: row.intended_major, highlightLink: row.highlight_link,
    highlightNote: row.highlight_note, coachNotes: row.coach_notes,
    photoUrl: row.photo_url, sortOrder: row.sort_order || 0,
    attributes: row.attributes ? JSON.parse(row.attributes) : {},
  };
}

// ─── Express App ────────────────────────────────────────────────────────────
const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Ensure DB is initialized before every request
app.use(async (req, res, next) => {
  try {
    await initDB();
    next();
  } catch (err) {
    console.error('DB init error:', err);
    res.status(500).json({ error: 'Database initialization failed' });
  }
});

// ─── Auth Routes ────────────────────────────────────────────────────────────
app.post('/api/auth/setup', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'Username and password required' });
  if (password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' });

  const existing = await db.execute('SELECT COUNT(*) as count FROM users');
  if (existing.rows[0].count > 0) return res.status(403).json({ error: 'Admin account already exists.' });

  const hash = await bcrypt.hash(password, 12);
  await db.execute({ sql: 'INSERT INTO users (username, password_hash) VALUES (?, ?)', args: [username, hash] });
  const token = jwt.sign({ username }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, username });
});

app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'Username and password required' });

  const result = await db.execute({ sql: 'SELECT * FROM users WHERE username = ?', args: [username] });
  if (result.rows.length === 0) return res.status(401).json({ error: 'Invalid credentials' });

  const user = result.rows[0];
  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

  const token = jwt.sign({ username: user.username, id: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, username: user.username });
});

app.get('/api/auth/me', authMiddleware, (req, res) => {
  res.json({ username: req.user.username });
});

app.put('/api/auth/password', authMiddleware, async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) return res.status(400).json({ error: 'Current and new password required' });
  if (newPassword.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters' });

  const result = await db.execute({ sql: 'SELECT * FROM users WHERE username = ?', args: [req.user.username] });
  const user = result.rows[0];
  const valid = await bcrypt.compare(currentPassword, user.password_hash);
  if (!valid) return res.status(401).json({ error: 'Current password is incorrect' });

  const hash = await bcrypt.hash(newPassword, 12);
  await db.execute({ sql: 'UPDATE users SET password_hash = ? WHERE username = ?', args: [hash, req.user.username] });
  res.json({ message: 'Password updated' });
});

app.get('/api/auth/status', async (req, res) => {
  const result = await db.execute('SELECT COUNT(*) as count FROM users');
  res.json({ adminExists: result.rows[0].count > 0 });
});

// ─── Player Routes ──────────────────────────────────────────────────────────
app.get('/api/players', async (req, res) => {
  const result = await db.execute('SELECT * FROM players ORDER BY sort_order ASC, class_year ASC, name ASC');
  res.json(result.rows.map(formatPlayer));
});

app.put('/api/players/reorder', authMiddleware, async (req, res) => {
  const { order } = req.body;
  if (!Array.isArray(order)) return res.status(400).json({ error: 'order array required' });
  for (let i = 0; i < order.length; i++) {
    await db.execute({ sql: 'UPDATE players SET sort_order = ? WHERE id = ?', args: [i, order[i]] });
  }
  res.json({ message: 'Order updated' });
});

app.post('/api/players/bulk-delete', authMiddleware, async (req, res) => {
  const { ids } = req.body;
  if (!Array.isArray(ids) || ids.length === 0) return res.status(400).json({ error: 'ids array required' });
  for (const id of ids) {
    await db.execute({ sql: 'DELETE FROM players WHERE id = ?', args: [id] });
  }
  res.json({ message: `Deleted ${ids.length} players` });
});

app.get('/api/players/:id', async (req, res) => {
  const result = await db.execute({ sql: 'SELECT * FROM players WHERE id = ?', args: [req.params.id] });
  if (result.rows.length === 0) return res.status(404).json({ error: 'Player not found' });
  res.json(formatPlayer(result.rows[0]));
});

app.post('/api/players', authMiddleware, async (req, res) => {
  const p = req.body;
  const attrs = p.attributes ? JSON.stringify(p.attributes) : null;
  const result = await db.execute({
    sql: `INSERT INTO players (name, number, position, class_year, height, weight, age, hometown,
      forty_yard, shuttle, three_cone_drill, vertical, broad_jump, bench_press, squat, power_clean,
      track_100m, track_200m, gpa, sat_score, act_score, core_gpa, ncaa_eligible, intended_major,
      highlight_link, highlight_note, coach_notes, photo_url, attributes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      p.name, p.number, p.position, p.classYear, p.height, p.weight, p.age, p.hometown,
      p.fortyYard, p.shuttle, p.threeConeDrill, p.vertical, p.broadJump, p.benchPress, p.squat, p.powerClean,
      p.trackSpeed100m, p.trackSpeed200m, p.gpa, p.satScore, p.actScore, p.coreGPA,
      p.ncaaEligible ? 1 : 0, p.intendedMajor, p.highlightLink, p.highlightNote, p.coachNotes, p.photoUrl, attrs,
    ],
  });
  res.status(201).json({ id: Number(result.lastInsertRowid), message: 'Player created' });
});

app.put('/api/players/:id', authMiddleware, async (req, res) => {
  const p = req.body;
  const attrs = p.attributes ? JSON.stringify(p.attributes) : null;
  await db.execute({
    sql: `UPDATE players SET name=?, number=?, position=?, class_year=?, height=?, weight=?, age=?, hometown=?,
      forty_yard=?, shuttle=?, three_cone_drill=?, vertical=?, broad_jump=?, bench_press=?, squat=?, power_clean=?,
      track_100m=?, track_200m=?, gpa=?, sat_score=?, act_score=?, core_gpa=?, ncaa_eligible=?, intended_major=?,
      highlight_link=?, highlight_note=?, coach_notes=?, photo_url=?, attributes=?, updated_at=datetime('now')
      WHERE id=?`,
    args: [
      p.name, p.number, p.position, p.classYear, p.height, p.weight, p.age, p.hometown,
      p.fortyYard, p.shuttle, p.threeConeDrill, p.vertical, p.broadJump, p.benchPress, p.squat, p.powerClean,
      p.trackSpeed100m, p.trackSpeed200m, p.gpa, p.satScore, p.actScore, p.coreGPA,
      p.ncaaEligible ? 1 : 0, p.intendedMajor, p.highlightLink, p.highlightNote, p.coachNotes, p.photoUrl, attrs,
      req.params.id,
    ],
  });
  res.json({ message: 'Player updated' });
});

app.delete('/api/players/:id', authMiddleware, async (req, res) => {
  await db.execute({ sql: 'DELETE FROM players WHERE id = ?', args: [req.params.id] });
  res.json({ message: 'Player deleted' });
});

// ─── Coach Routes ───────────────────────────────────────────────────────────
app.get('/api/coaches', async (req, res) => {
  const result = await db.execute('SELECT * FROM coaches ORDER BY sort_order ASC, id ASC');
  res.json(result.rows);
});

app.post('/api/coaches', authMiddleware, async (req, res) => {
  const { name, title, phone, email, description, photo_url, sort_order } = req.body;
  const result = await db.execute({
    sql: 'INSERT INTO coaches (name, title, phone, email, description, photo_url, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)',
    args: [name, title, phone, email, description, photo_url || null, sort_order || 0],
  });
  res.status(201).json({ id: Number(result.lastInsertRowid), message: 'Coach added' });
});

app.put('/api/coaches/:id', authMiddleware, async (req, res) => {
  const { name, title, phone, email, description, photo_url, sort_order } = req.body;
  await db.execute({
    sql: 'UPDATE coaches SET name=?, title=?, phone=?, email=?, description=?, photo_url=?, sort_order=? WHERE id=?',
    args: [name, title, phone, email, description, photo_url || null, sort_order || 0, req.params.id],
  });
  res.json({ message: 'Coach updated' });
});

app.delete('/api/coaches/:id', authMiddleware, async (req, res) => {
  await db.execute({ sql: 'DELETE FROM coaches WHERE id = ?', args: [req.params.id] });
  res.json({ message: 'Coach deleted' });
});

// ─── Schedule Routes ────────────────────────────────────────────────────────
app.get('/api/schedule', async (req, res) => {
  const season = req.query.season;
  let result;
  if (season) {
    result = await db.execute({ sql: 'SELECT * FROM schedule WHERE season = ? ORDER BY week ASC', args: [season] });
  } else {
    result = await db.execute('SELECT * FROM schedule ORDER BY season DESC, week ASC');
  }
  res.json(result.rows);
});

app.post('/api/schedule', authMiddleware, async (req, res) => {
  const { week, game_date, opponent, location, result: gameResult, season } = req.body;
  const dbResult = await db.execute({
    sql: 'INSERT INTO schedule (week, game_date, opponent, location, result, season) VALUES (?, ?, ?, ?, ?, ?)',
    args: [week, game_date, opponent, location, gameResult || null, season],
  });
  res.status(201).json({ id: Number(dbResult.lastInsertRowid), message: 'Game added' });
});

app.put('/api/schedule/:id', authMiddleware, async (req, res) => {
  const { week, game_date, opponent, location, result: gameResult, season } = req.body;
  await db.execute({
    sql: 'UPDATE schedule SET week=?, game_date=?, opponent=?, location=?, result=?, season=? WHERE id=?',
    args: [week, game_date, opponent, location, gameResult || null, season, req.params.id],
  });
  res.json({ message: 'Game updated' });
});

app.delete('/api/schedule/:id', authMiddleware, async (req, res) => {
  await db.execute({ sql: 'DELETE FROM schedule WHERE id = ?', args: [req.params.id] });
  res.json({ message: 'Game deleted' });
});

// ─── Alumni Routes ──────────────────────────────────────────────────────────
app.get('/api/alumni', async (req, res) => {
  const result = await db.execute('SELECT * FROM alumni ORDER BY grad_year DESC, name ASC');
  res.json(result.rows);
});

app.post('/api/alumni/bulk-delete', authMiddleware, async (req, res) => {
  const { ids } = req.body;
  if (!Array.isArray(ids) || ids.length === 0) return res.status(400).json({ error: 'ids array required' });
  for (const id of ids) {
    await db.execute({ sql: 'DELETE FROM alumni WHERE id = ?', args: [id] });
  }
  res.json({ message: `Deleted ${ids.length} alumni` });
});

app.get('/api/alumni/:id', async (req, res) => {
  const result = await db.execute({ sql: 'SELECT * FROM alumni WHERE id = ?', args: [req.params.id] });
  if (result.rows.length === 0) return res.status(404).json({ error: 'Alumni not found' });
  res.json(result.rows[0]);
});

app.post('/api/alumni', authMiddleware, async (req, res) => {
  const a = req.body;
  const result = await db.execute({
    sql: `INSERT INTO alumni (name, position, grad_year, photo_url, hometown, college, college_logo_url,
      scholarship_type, sport, major, achievements, highlight_link, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [a.name, a.position, a.grad_year, a.photo_url, a.hometown, a.college, a.college_logo_url,
      a.scholarship_type, a.sport || 'Football', a.major, a.achievements, a.highlight_link, a.notes],
  });
  res.status(201).json({ id: Number(result.lastInsertRowid), message: 'Alumni added' });
});

app.put('/api/alumni/:id', authMiddleware, async (req, res) => {
  const a = req.body;
  await db.execute({
    sql: `UPDATE alumni SET name=?, position=?, grad_year=?, photo_url=?, hometown=?, college=?, college_logo_url=?,
      scholarship_type=?, sport=?, major=?, achievements=?, highlight_link=?, notes=? WHERE id=?`,
    args: [a.name, a.position, a.grad_year, a.photo_url, a.hometown, a.college, a.college_logo_url,
      a.scholarship_type, a.sport || 'Football', a.major, a.achievements, a.highlight_link, a.notes, req.params.id],
  });
  res.json({ message: 'Alumni updated' });
});

app.delete('/api/alumni/:id', authMiddleware, async (req, res) => {
  await db.execute({ sql: 'DELETE FROM alumni WHERE id = ?', args: [req.params.id] });
  res.json({ message: 'Alumni deleted' });
});

// ─── Settings Routes ────────────────────────────────────────────────────────
app.get('/api/settings', async (req, res) => {
  const result = await db.execute('SELECT * FROM site_settings');
  const settings = {};
  result.rows.forEach((row) => { settings[row.key] = row.value; });
  res.json(settings);
});

app.put('/api/settings', authMiddleware, async (req, res) => {
  const updates = req.body;
  for (const [key, value] of Object.entries(updates)) {
    await db.execute({
      sql: 'INSERT INTO site_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = ?',
      args: [key, value, value],
    });
  }
  res.json({ message: 'Settings updated' });
});

// ─── Upload Route ───────────────────────────────────────────────────────────
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

app.post('/api/upload', authMiddleware, upload.single('image'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

  if (process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY) {
    try {
      const cloudinary = require('cloudinary').v2;
      cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET,
      });
      const result = await new Promise((resolve, reject) => {
        cloudinary.uploader.upload_stream(
          { folder: 'football-site', transformation: [{ width: 600, height: 600, crop: 'limit', quality: 'auto' }] },
          (err, result) => (err ? reject(err) : resolve(result))
        ).end(req.file.buffer);
      });
      return res.json({ url: result.secure_url });
    } catch (err) {
      console.error('Cloudinary upload error:', err);
      return res.status(500).json({ error: 'Image upload failed' });
    }
  }

  const base64 = req.file.buffer.toString('base64');
  const dataUrl = `data:${req.file.mimetype};base64,${base64}`;
  res.json({ url: dataUrl });
});

// ─── Contact Form ───────────────────────────────────────────────────────────
app.post('/api/contact', async (req, res) => {
  const { name, title, school, division, email, phone, playerInterest, message } = req.body;
  if (!name || !email || !message || !school) {
    return res.status(400).json({ error: 'Name, email, school, and message are required.' });
  }

  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    try {
      const nodemailer = require('nodemailer');
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT || '587'),
        secure: process.env.SMTP_SECURE === 'true',
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      });
      await transporter.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to: process.env.COACH_EMAIL || 'coach@northsidewarriors.com',
        replyTo: email,
        subject: `Recruiting Inquiry from ${name} - ${school}`,
        html: `<h2>New Recruiting Inquiry</h2>
          <p><strong>From:</strong> ${name}</p>
          <p><strong>Title:</strong> ${title || 'N/A'}</p>
          <p><strong>School:</strong> ${school}</p>
          <p><strong>Division:</strong> ${division || 'N/A'}</p>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Phone:</strong> ${phone || 'N/A'}</p>
          <p><strong>Player(s) of Interest:</strong> ${playerInterest || 'N/A'}</p>
          <hr/><p><strong>Message:</strong></p><p>${message}</p>`,
      });
      return res.json({ success: true, message: 'Email sent successfully.' });
    } catch (err) {
      console.error('Email send error:', err);
      return res.status(500).json({ error: 'Failed to send email.' });
    }
  }

  console.log('--- New Contact Submission ---', { name, title, school, division, email, phone, playerInterest, message });
  res.json({ success: true, message: 'Message received. Our coaching staff will respond within 24-48 hours.' });
});

// ─── CSV Import ─────────────────────────────────────────────────────────────
app.post('/api/import/players', authMiddleware, async (req, res) => {
  try {
    await initDB();
    const { rows } = req.body;
    if (!Array.isArray(rows) || rows.length === 0) {
      return res.status(400).json({ error: 'No rows provided' });
    }
    let imported = 0;
    for (const r of rows) {
      if (!r.name) continue;
      await db.execute({
        sql: `INSERT INTO players (name, number, position, class_year, height, weight, age, hometown,
          forty_yard, shuttle, three_cone_drill, vertical, broad_jump, bench_press, squat, power_clean,
          track_100m, track_200m, gpa, sat_score, act_score, core_gpa, ncaa_eligible, intended_major,
          highlight_link, highlight_note, coach_notes) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
        args: [
          r.name, r.number ? parseInt(r.number) : null, r.position || null, r.class_year ? parseInt(r.class_year) : null,
          r.height || null, r.weight ? parseInt(r.weight) : null, r.age ? parseInt(r.age) : null, r.hometown || null,
          r.forty_yard ? parseFloat(r.forty_yard) : null, r.shuttle ? parseFloat(r.shuttle) : null,
          r.three_cone_drill ? parseFloat(r.three_cone_drill) : null, r.vertical ? parseFloat(r.vertical) : null,
          r.broad_jump || null, r.bench_press ? parseInt(r.bench_press) : null,
          r.squat ? parseInt(r.squat) : null, r.power_clean ? parseInt(r.power_clean) : null,
          r.track_100m ? parseFloat(r.track_100m) : null, r.track_200m ? parseFloat(r.track_200m) : null,
          r.gpa ? parseFloat(r.gpa) : null, r.sat_score ? parseInt(r.sat_score) : null,
          r.act_score ? parseInt(r.act_score) : null, r.core_gpa ? parseFloat(r.core_gpa) : null,
          r.ncaa_eligible !== undefined ? (r.ncaa_eligible === 'false' || r.ncaa_eligible === '0' ? 0 : 1) : 1,
          r.intended_major || null, r.highlight_link || null, r.highlight_note || null, r.coach_notes || null,
        ],
      });
      imported++;
    }
    res.json({ success: true, imported });
  } catch (err) {
    console.error('CSV import players error:', err);
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/import/alumni', authMiddleware, async (req, res) => {
  try {
    await initDB();
    const { rows } = req.body;
    if (!Array.isArray(rows) || rows.length === 0) {
      return res.status(400).json({ error: 'No rows provided' });
    }
    let imported = 0;
    for (const r of rows) {
      if (!r.name) continue;
      await db.execute({
        sql: `INSERT INTO alumni (name, position, grad_year, hometown, college, college_logo_url,
          scholarship_type, sport, major, achievements, highlight_link, notes) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
        args: [
          r.name, r.position || null, r.grad_year ? parseInt(r.grad_year) : null,
          r.hometown || null, r.college || null, r.college_logo_url || null,
          r.scholarship_type || null, r.sport || 'Football', r.major || null,
          r.achievements || null, r.highlight_link || null, r.notes || null,
        ],
      });
      imported++;
    }
    res.json({ success: true, imported });
  } catch (err) {
    console.error('CSV import alumni error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ─── Health Check ───────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// ─── Export ─────────────────────────────────────────────────────────────────
module.exports.handler = serverless(app);
