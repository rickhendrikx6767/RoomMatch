const express = require('express');
const { pool } = require('../db');
const { requireAuth } = require('../auth');

const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    const uid = req.user.id;
    const { rows } = await pool.query(
      `SELECT m.id as match_id, m.room_id, m.seeker_id, m.provider_id, m.created_at,
              r.title as room_title, r.photos as room_photos, r.neighbourhood,
              us.name as seeker_name, us.photos as seeker_photos,
              up.name as provider_name,
              (SELECT text FROM messages WHERE match_id = m.id ORDER BY created_at DESC LIMIT 1) as last_message,
              (SELECT created_at FROM messages WHERE match_id = m.id ORDER BY created_at DESC LIMIT 1) as last_message_at,
              (SELECT COUNT(*) FROM messages WHERE match_id = m.id AND sender_id != $1 AND read = 0) as unread_count
       FROM matches m
       JOIN rooms r ON m.room_id = r.id
       JOIN users us ON m.seeker_id = us.id
       JOIN users up ON m.provider_id = up.id
       WHERE m.seeker_id = $1 OR m.provider_id = $1
       ORDER BY last_message_at DESC NULLS LAST`,
      [uid]
    );

    const parsed = rows.map(m => {
      try { m.room_photos = JSON.parse(m.room_photos || '[]'); } catch { m.room_photos = []; }
      try { m.seeker_photos = JSON.parse(m.seeker_photos || '[]'); } catch { m.seeker_photos = []; }
      m.unread_count = parseInt(m.unread_count) || 0;
      return m;
    });

    res.json(parsed);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:matchId', requireAuth, async (req, res) => {
  try {
    const { rows: [match] } = await pool.query('SELECT * FROM matches WHERE id = $1', [req.params.matchId]);
    if (!match) return res.status(404).json({ error: 'Match not found' });

    const uid = req.user.id;
    if (match.seeker_id !== uid && match.provider_id !== uid) return res.status(403).json({ error: 'Forbidden' });

    await pool.query('UPDATE messages SET read = 1 WHERE match_id = $1 AND sender_id != $2', [req.params.matchId, uid]);

    const { rows } = await pool.query(
      `SELECT msg.*, u.name as sender_name
       FROM messages msg
       JOIN users u ON msg.sender_id = u.id
       WHERE msg.match_id = $1
       ORDER BY msg.created_at ASC`,
      [req.params.matchId]
    );

    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:matchId', requireAuth, async (req, res) => {
  try {
    const { rows: [match] } = await pool.query('SELECT * FROM matches WHERE id = $1', [req.params.matchId]);
    if (!match) return res.status(404).json({ error: 'Match not found' });

    const uid = req.user.id;
    if (match.seeker_id !== uid && match.provider_id !== uid) return res.status(403).json({ error: 'Forbidden' });

    const { text } = req.body;
    if (!text?.trim()) return res.status(400).json({ error: 'text required' });

    const { rows: [message] } = await pool.query(
      'INSERT INTO messages (match_id, sender_id, text) VALUES ($1,$2,$3) RETURNING *',
      [req.params.matchId, uid, text.trim()]
    );

    res.json(message);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
