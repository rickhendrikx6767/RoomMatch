const express = require('express');
const { pool } = require('../db');
const { requireAuth } = require('../auth');

const router = express.Router();

router.post('/swipe', requireAuth, async (req, res) => {
  try {
    const { targetId, targetType, action } = req.body;
    if (!targetId || !targetType || !action) return res.status(400).json({ error: 'targetId, targetType, action required' });

    await pool.query(
      `INSERT INTO swipes (swiper_id, target_id, target_type, action)
       VALUES ($1,$2,$3,$4)
       ON CONFLICT (swiper_id, target_id, target_type) DO UPDATE SET action = EXCLUDED.action`,
      [req.user.id, targetId, targetType, action]
    );

    let matchCreated = false;
    let matchId = null;

    if (action === 'like' || action === 'superlike') {
      if (targetType === 'room') {
        const { rows: [room] } = await pool.query('SELECT * FROM rooms WHERE id = $1', [targetId]);
        if (room?.provider_id) {
          const { rows: providerLiked } = await pool.query(
            "SELECT id FROM swipes WHERE swiper_id = $1 AND target_id = $2 AND target_type = 'seeker' AND action IN ('like','superlike')",
            [room.provider_id, req.user.id]
          );
          if (providerLiked.length) {
            const { rows: existing } = await pool.query(
              'SELECT id FROM matches WHERE seeker_id = $1 AND room_id = $2',
              [req.user.id, targetId]
            );
            if (!existing.length) {
              const { rows: [match] } = await pool.query(
                'INSERT INTO matches (seeker_id, provider_id, room_id) VALUES ($1,$2,$3) RETURNING id',
                [req.user.id, room.provider_id, targetId]
              );
              matchCreated = true;
              matchId = match.id;
            }
          }
        }
      } else if (targetType === 'seeker') {
        const { rows: providerRooms } = await pool.query('SELECT * FROM rooms WHERE provider_id = $1', [req.user.id]);
        for (const room of providerRooms) {
          const { rows: seekerLiked } = await pool.query(
            "SELECT id FROM swipes WHERE swiper_id = $1 AND target_id = $2 AND target_type = 'room' AND action IN ('like','superlike')",
            [targetId, room.id]
          );
          if (seekerLiked.length) {
            const { rows: existing } = await pool.query(
              'SELECT id FROM matches WHERE seeker_id = $1 AND room_id = $2',
              [targetId, room.id]
            );
            if (!existing.length) {
              const { rows: [match] } = await pool.query(
                'INSERT INTO matches (seeker_id, provider_id, room_id) VALUES ($1,$2,$3) RETURNING id',
                [targetId, req.user.id, room.id]
              );
              matchCreated = true;
              matchId = match.id;
            }
            break;
          }
        }
      }
    }

    res.json({ ok: true, matchCreated, matchId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/', requireAuth, async (req, res) => {
  try {
    const uid = req.user.id;
    const role = req.user.role;
    let rows;

    if (role === 'seeker') {
      ({ rows } = await pool.query(
        `SELECT m.*, r.title as room_title, r.photos as room_photos, r.price, r.neighbourhood,
                u.name as provider_name
         FROM matches m
         JOIN rooms r ON m.room_id = r.id
         JOIN users u ON m.provider_id = u.id
         WHERE m.seeker_id = $1
         ORDER BY m.created_at DESC`,
        [uid]
      ));
    } else {
      ({ rows } = await pool.query(
        `SELECT m.*, r.title as room_title, r.photos as room_photos, r.price, r.neighbourhood,
                u.name as seeker_name, u.photos as seeker_photos, u.age as seeker_age
         FROM matches m
         JOIN rooms r ON m.room_id = r.id
         JOIN users u ON m.seeker_id = u.id
         WHERE m.provider_id = $1
         ORDER BY m.created_at DESC`,
        [uid]
      ));
    }

    const parsed = rows.map(m => {
      try { m.room_photos = JSON.parse(m.room_photos || '[]'); } catch { m.room_photos = []; }
      try { m.seeker_photos = JSON.parse(m.seeker_photos || '[]'); } catch { m.seeker_photos = []; }
      return m;
    });

    res.json(parsed);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/liked-me', requireAuth, async (req, res) => {
  try {
    const uid = req.user.id;
    const role = req.user.role;

    if (role === 'seeker') {
      const { rows } = await pool.query(
        `SELECT DISTINCT u.id, u.name, u.photos, r.id as room_id, r.title, r.price, r.neighbourhood, r.photos as room_photos
         FROM swipes s
         JOIN rooms r ON s.target_id = r.id
         JOIN users u ON r.provider_id = u.id
         WHERE s.target_type = 'seeker' AND s.action IN ('like','superlike') AND s.swiper_id = r.provider_id
         LIMIT 20`
      );
      res.json(rows);
    } else {
      const { rows } = await pool.query(
        `SELECT DISTINCT u.id, u.name, u.age, u.photos, u.bio
         FROM swipes s
         JOIN users u ON s.swiper_id = u.id
         WHERE s.target_type = 'room' AND s.action IN ('like','superlike')
         AND s.target_id IN (SELECT id FROM rooms WHERE provider_id = $1)`,
        [uid]
      );
      const parsed = rows.map(u => {
        try { u.photos = JSON.parse(u.photos || '[]'); } catch { u.photos = []; }
        return u;
      });
      res.json(parsed);
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
