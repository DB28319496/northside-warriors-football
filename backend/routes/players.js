const express = require('express');
const { db } = require('../db');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// GET /api/players — Public: list all players
router.get('/', async (req, res) => {
  const result = await db.execute('SELECT * FROM players ORDER BY class_year ASC, name ASC');
  const players = result.rows.map(formatPlayer);
  res.json(players);
});

// GET /api/players/:id — Public: single player
router.get('/:id', async (req, res) => {
  const result = await db.execute({ sql: 'SELECT * FROM players WHERE id = ?', args: [req.params.id] });
  if (result.rows.length === 0) return res.status(404).json({ error: 'Player not found' });
  res.json(formatPlayer(result.rows[0]));
});

// POST /api/players — Admin: create player
router.post('/', authMiddleware, async (req, res) => {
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

// PUT /api/players/:id — Admin: update player
router.put('/:id', authMiddleware, async (req, res) => {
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

// DELETE /api/players/:id — Admin: delete player
router.delete('/:id', authMiddleware, async (req, res) => {
  await db.execute({ sql: 'DELETE FROM players WHERE id = ?', args: [req.params.id] });
  res.json({ message: 'Player deleted' });
});

function formatPlayer(row) {
  return {
    id: row.id,
    name: row.name,
    number: row.number,
    position: row.position,
    classYear: row.class_year,
    height: row.height,
    weight: row.weight,
    age: row.age,
    hometown: row.hometown,
    fortyYard: row.forty_yard,
    shuttle: row.shuttle,
    threeConeDrill: row.three_cone_drill,
    vertical: row.vertical,
    broadJump: row.broad_jump,
    benchPress: row.bench_press,
    squat: row.squat,
    powerClean: row.power_clean,
    trackSpeed100m: row.track_100m,
    trackSpeed200m: row.track_200m,
    gpa: row.gpa,
    satScore: row.sat_score,
    actScore: row.act_score,
    coreGPA: row.core_gpa,
    ncaaEligible: row.ncaa_eligible === 1,
    intendedMajor: row.intended_major,
    highlightLink: row.highlight_link,
    highlightNote: row.highlight_note,
    coachNotes: row.coach_notes,
    photoUrl: row.photo_url,
    attributes: row.attributes ? JSON.parse(row.attributes) : {},
  };
}

module.exports = router;
