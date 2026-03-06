const express = require('express');
const { db } = require('../db');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// GET /api/settings — Public: get all settings
router.get('/', async (req, res) => {
  const result = await db.execute('SELECT * FROM site_settings');
  const settings = {};
  result.rows.forEach((row) => {
    settings[row.key] = row.value;
  });
  res.json(settings);
});

// PUT /api/settings — Admin: update settings (accepts object of key-value pairs)
router.put('/', authMiddleware, async (req, res) => {
  const updates = req.body;
  for (const [key, value] of Object.entries(updates)) {
    await db.execute({
      sql: 'INSERT INTO site_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = ?',
      args: [key, value, value],
    });
  }
  res.json({ message: 'Settings updated' });
});

module.exports = router;
