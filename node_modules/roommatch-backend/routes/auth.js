const express = require('express');
const bcrypt = require('bcryptjs');
const { pool } = require('../db');
const { signToken, requireAuth } = require('../auth');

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

router.post('/register', async (req, res) => {
  try {
    const { email, password, name, age, role } = req.body;
    if (!email || !password || !role) return res.status(400).json({ error: 'email, password and role required' });

    const { rows: existing } = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.length) return res.status(409).json({ error: 'Email already registered' });

    const password_hash = await bcrypt.hash(password, 10);
    const { rows: [user] } = await pool.query(
      'INSERT INTO users (email, password_hash, name, age, role) VALUES ($1,$2,$3,$4,$5) RETURNING *',
      [email, password_hash, name || '', age || null, role]
    );

    const token = signToken({ id: user.id, email: user.email, role: user.role });
    res.json({ token, user: sanitize(user) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const { rows: [user] } = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

    const token = signToken({ id: user.id, email: user.email, role: user.role });
    res.json({ token, user: sanitize(user) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/me', requireAuth, async (req, res) => {
  try {
    const { rows: [user] } = await pool.query('SELECT * FROM users WHERE id = $1', [req.user.id]);
    if (!user) return res.status(404).json({ error: 'Not found' });
    res.json(sanitize(user));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
