const express = require('express');
const { pool } = require('../db');
const { requireAuth } = require('../auth');

const router = express.Router();

function sanitize(u) {
  if (!u) return null;
  const { password_hash, ...rest } = u;
  try { rest.photos = JSON.parse(rest.photos || '[]'); } catch { rest.photos = []; }
  try { rest.preferences = JSON.parse(rest.preferences || '{}'); } catch { rest.preferences = {}; }
  try { rest.priority_order = JSON.parse(rest.priority_order || '[]'); } catch { rest.priority_order = []; }
  try { rest.neighbourhoods = JSON.parse(rest.neighbourhoods || '[]'); } catch { rest.neighbourhoods = []; }
  return rest;
}

router.get('/', requireAuth, async (req, res) => {
  try {
    const { rows } = await pool.query("SELECT * FROM users WHERE role = 'seeker'");
    res.json(rows.map(sanitize));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/me', requireAuth, async (req, res) => {
  try {
    const { rows: [user] } = await pool.query('SELECT * FROM users WHERE id = $1', [req.user.id]);
    res.json(sanitize(user));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', requireAuth, async (req, res) => {
  try {
    const { rows: [user] } = await pool.query('SELECT * FROM users WHERE id = $1', [req.params.id]);
    if (!user) return res.status(404).json({ error: 'Not found' });
    res.json(sanitize(user));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/me', requireAuth, async (req, res) => {
  try {
    const fields = ['name','age','bio','gender','budget_min','budget_max','move_in_date','gender_pref'];
    const jsonFields = ['photos','preferences','priority_order','neighbourhoods'];
    const sets = [], params = [];
    let p = 1;

    fields.forEach(f => { if (req.body[f] !== undefined) { sets.push(`${f} = $${p++}`); params.push(req.body[f]); } });
    jsonFields.forEach(f => { if (req.body[f] !== undefined) { sets.push(`${f} = $${p++}`); params.push(JSON.stringify(req.body[f])); } });

    if (sets.length > 0) {
      params.push(req.user.id);
      await pool.query(`UPDATE users SET ${sets.join(', ')} WHERE id = $${p}`, params);
    }

    const { rows: [user] } = await pool.query('SELECT * FROM users WHERE id = $1', [req.user.id]);
    res.json(sanitize(user));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
