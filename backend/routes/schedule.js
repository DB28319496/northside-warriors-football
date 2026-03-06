const express = require('express');
const { db } = require('../db');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// GET /api/schedule — Public
router.get('/', async (req, res) => {
  const season = req.query.season;
  let result;
  if (season) {
    result = await db.execute({ sql: 'SELECT * FROM schedule WHERE season = ? ORDER BY week ASC', args: [season] });
  } else {
    result = await db.execute('SELECT * FROM schedule ORDER BY season DESC, week ASC');
  }
  res.json(result.rows);
});

// POST /api/schedule — Admin
router.post('/', authMiddleware, async (req, res) => {
  const { week, game_date, opponent, location, result: gameResult, season } = req.body;
  const dbResult = await db.execute({
    sql: 'INSERT INTO schedule (week, game_date, opponent, location, result, season) VALUES (?, ?, ?, ?, ?, ?)',
    args: [week, game_date, opponent, location, gameResult || null, season],
  });
  res.status(201).json({ id: Number(dbResult.lastInsertRowid), message: 'Game added' });
});

// PUT /api/schedule/:id — Admin
router.put('/:id', authMiddleware, async (req, res) => {
  const { week, game_date, opponent, location, result: gameResult, season } = req.body;
  await db.execute({
    sql: 'UPDATE schedule SET week=?, game_date=?, opponent=?, location=?, result=?, season=? WHERE id=?',
    args: [week, game_date, opponent, location, gameResult || null, season, req.params.id],
  });
  res.json({ message: 'Game updated' });
});

// DELETE /api/schedule/:id — Admin
router.delete('/:id', authMiddleware, async (req, res) => {
  await db.execute({ sql: 'DELETE FROM schedule WHERE id = ?', args: [req.params.id] });
  res.json({ message: 'Game deleted' });
});

module.exports = router;
