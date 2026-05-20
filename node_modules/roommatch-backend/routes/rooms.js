const express = require('express');
const { pool } = require('../db');
const { requireAuth } = require('../auth');

const router = express.Router();

const WEIGHTS = [1.45, 1.25, 1.0, 0.82, 0.65];
const PREF_KEYS = ['cleanliness', 'sleep', 'social', 'guests', 'study'];

function calcScore(seekerPrefs, roomPrefs, priorityOrder) {
  const order = (priorityOrder && priorityOrder.length === 5) ? priorityOrder : PREF_KEYS;
  let weighted = 0, totalW = 0;
  order.forEach((key, i) => {
    const w = WEIGHTS[i] || 0.65;
    const s = seekerPrefs[key] ?? 50;
    const r = roomPrefs[key] ?? 50;
    weighted += (100 - Math.abs(s - r)) * w;
    totalW += w;
  });
  return Math.round(weighted / totalW);
}

function parseRoom(r) {
  try { r.photos = JSON.parse(r.photos || '[]'); } catch { r.photos = []; }
  try { r.amenities = JSON.parse(r.amenities || '[]'); } catch { r.amenities = []; }
  try { r.ideal_tenant_prefs = JSON.parse(r.ideal_tenant_prefs || '{}'); } catch { r.ideal_tenant_prefs = {}; }
  return r;
}

router.get('/', requireAuth, async (req, res) => {
  try {
    const { neighbourhood, budget_max, limit = 50, offset = 0 } = req.query;
    const conditions = [];
    const params = [];
    let p = 1;

    if (neighbourhood) { conditions.push(`neighbourhood = $${p++}`); params.push(neighbourhood); }
    if (budget_max) { conditions.push(`price <= $${p++}`); params.push(Number(budget_max)); }

    const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';
    params.push(Number(limit), Number(offset));

    const { rows: rooms } = await pool.query(
      `SELECT * FROM rooms ${where} LIMIT $${p} OFFSET $${p + 1}`,
      params
    );

    const { rows: [userRow] } = await pool.query('SELECT * FROM users WHERE id = $1', [req.user.id]);
    let seekerPrefs = {};
    let priorityOrder = PREF_KEYS;
    try { seekerPrefs = JSON.parse(userRow.preferences || '{}'); } catch {}
    try { priorityOrder = JSON.parse(userRow.priority_order || '[]'); } catch {}

    const parsed = rooms.map(parseRoom);
    const withScores = parsed.map(r => ({
      ...r,
      match_score: calcScore(seekerPrefs, r.ideal_tenant_prefs, priorityOrder)
    }));

    if (userRow.role === 'seeker') {
      withScores.sort((a, b) => b.match_score - a.match_score);
    }

    res.json(withScores);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', requireAuth, async (req, res) => {
  try {
    const { rows: [room] } = await pool.query('SELECT * FROM rooms WHERE id = $1', [req.params.id]);
    if (!room) return res.status(404).json({ error: 'Room not found' });
    res.json(parseRoom(room));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', requireAuth, async (req, res) => {
  try {
    if (req.user.role !== 'provider') return res.status(403).json({ error: 'Only providers can create rooms' });
    const { title, description, address, neighbourhood, price, size, housemates, available_from, photos, amenities, ideal_tenant_prefs } = req.body;

    const { rows: [room] } = await pool.query(
      `INSERT INTO rooms (provider_id, title, description, address, neighbourhood, price, size, housemates, available_from, photos, amenities, ideal_tenant_prefs)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING *`,
      [req.user.id, title, description, address, neighbourhood, price, size, housemates, available_from,
       JSON.stringify(photos || []), JSON.stringify(amenities || []), JSON.stringify(ideal_tenant_prefs || {})]
    );
    res.json(parseRoom(room));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', requireAuth, async (req, res) => {
  try {
    const { rows: [room] } = await pool.query('SELECT * FROM rooms WHERE id = $1', [req.params.id]);
    if (!room) return res.status(404).json({ error: 'Not found' });
    if (room.provider_id !== req.user.id) return res.status(403).json({ error: 'Forbidden' });

    const fields = ['title','description','address','neighbourhood','price','size','housemates','available_from'];
    const jsonFields = ['photos','amenities','ideal_tenant_prefs'];
    const sets = [], params = [];
    let p = 1;

    fields.forEach(f => { if (req.body[f] !== undefined) { sets.push(`${f} = $${p++}`); params.push(req.body[f]); } });
    jsonFields.forEach(f => { if (req.body[f] !== undefined) { sets.push(`${f} = $${p++}`); params.push(JSON.stringify(req.body[f])); } });

    if (sets.length === 0) return res.json(parseRoom(room));
    params.push(req.params.id);
    const { rows: [updated] } = await pool.query(`UPDATE rooms SET ${sets.join(', ')} WHERE id = $${p} RETURNING *`, params);
    res.json(parseRoom(updated));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const { rows: [room] } = await pool.query('SELECT * FROM rooms WHERE id = $1', [req.params.id]);
    if (!room) return res.status(404).json({ error: 'Not found' });
    if (room.provider_id !== req.user.id) return res.status(403).json({ error: 'Forbidden' });
    await pool.query('DELETE FROM rooms WHERE id = $1', [req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
