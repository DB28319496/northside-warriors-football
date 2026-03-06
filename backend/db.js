const { createClient } = require('@libsql/client');
require('dotenv').config();

const db = createClient({
  url: process.env.TURSO_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

async function initDB() {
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
      name TEXT NOT NULL,
      number INTEGER,
      position TEXT,
      class_year INTEGER,
      height TEXT,
      weight INTEGER,
      age INTEGER,
      hometown TEXT,
      forty_yard REAL,
      shuttle REAL,
      three_cone_drill REAL,
      vertical REAL,
      broad_jump TEXT,
      bench_press INTEGER,
      squat INTEGER,
      power_clean INTEGER,
      track_100m REAL,
      track_200m REAL,
      gpa REAL,
      sat_score INTEGER,
      act_score INTEGER,
      core_gpa REAL,
      ncaa_eligible INTEGER DEFAULT 1,
      intended_major TEXT,
      highlight_link TEXT,
      highlight_note TEXT,
      coach_notes TEXT,
      photo_url TEXT,
      attributes TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS coaches (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      title TEXT,
      phone TEXT,
      email TEXT,
      description TEXT,
      photo_url TEXT,
      sort_order INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS schedule (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      week INTEGER,
      game_date TEXT,
      opponent TEXT NOT NULL,
      location TEXT,
      result TEXT,
      season INTEGER
    );
  `);

  // Seed default site settings if empty
  const settings = await db.execute('SELECT COUNT(*) as count FROM site_settings');
  if (settings.rows[0].count === 0) {
    const defaults = [
      ['team_name', 'Warriors'],
      ['school_name', 'Northside High School'],
      ['primary_color', '#1a1a2e'],
      ['accent_color', '#c8102e'],
      ['gold_color', '#d4af37'],
      ['school_address', '1234 Warrior Drive, Anytown, USA 12345'],
      ['athletic_dept_phone', '(555) 123-0000'],
      ['athletic_dept_email', 'athletics@northsidehs.edu'],
      ['team_record', '9-2'],
      ['team_season', '2025'],
      ['team_gpa', '3.2'],
      ['player_count', '85'],
      ['college_commits', '12'],
      ['program_description', 'Building champions on and off the field since 1985. Our program develops student-athletes who are prepared for success at the next level and beyond.'],
      ['logo_url', ''],
    ];
    for (const [key, value] of defaults) {
      await db.execute({
        sql: 'INSERT INTO site_settings (key, value) VALUES (?, ?)',
        args: [key, value],
      });
    }
  }

  console.log('Database initialized');
}

module.exports = { db, initDB };
