const express = require('express');
const { db } = require('../db');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// GET /api/coaches — Public
router.get('/', async (req, res) => {
  const result = await db.execute('SELECT * FROM coaches ORDER BY sort_order ASC, id ASC');
  res.json(result.rows);
});

// POST /api/coaches — Admin
router.post('/', authMiddleware, async (req, res) => {
  const { name, title, phone, email, description, photo_url, sort_order } = req.body;
  const result = await db.execute({
    sql: 'INSERT INTO coaches (name, title, phone, email, description, photo_url, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)',
    args: [name, title, phone, email, description, photo_url || null, sort_order || 0],
  });
  res.status(201).json({ id: Number(result.lastInsertRowid), message: 'Coach added' });
});

// PUT /api/coaches/:id — Admin
router.put('/:id', authMiddleware, async (req, res) => {
  const { name, title, phone, email, description, photo_url, sort_order } = req.body;
  await db.execute({
    sql: 'UPDATE coaches SET name=?, title=?, phone=?, email=?, description=?, photo_url=?, sort_order=? WHERE id=?',
    args: [name, title, phone, email, description, photo_url || null, sort_order || 0, req.params.id],
  });
  res.json({ message: 'Coach updated' });
});

// DELETE /api/coaches/:id — Admin
router.delete('/:id', authMiddleware, async (req, res) => {
  await db.execute({ sql: 'DELETE FROM coaches WHERE id = ?', args: [req.params.id] });
  res.json({ message: 'Coach deleted' });
});

module.exports = router;
