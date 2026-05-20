const express = require('express');
const { pool } = require('../db');
const { requireAuth } = require('../auth');

const router = express.Router();

// Puppeteer is optional — only loaded if available
async function tryScrapeFacebook() {
  try {
    const { scrapeFacebookGroup } = require('../scraper/facebook');
    return await scrapeFacebookGroup();
  } catch {
    return { ok: false, listings: [] };
  }
}

router.get('/fetch-listings', requireAuth, async (req, res) => {
  try {
    const result = await tryScrapeFacebook();

    if (!result.ok || result.listings.length === 0) {
      const { rows } = await pool.query("SELECT * FROM rooms WHERE source = 'facebook' LIMIT 20");
      const cached = rows.length > 0 ? rows : (await pool.query('SELECT * FROM rooms LIMIT 20')).rows;

      const parsed = cached.map(r => {
        try { r.photos = JSON.parse(r.photos || '[]'); } catch { r.photos = []; }
        try { r.amenities = JSON.parse(r.amenities || '[]'); } catch { r.amenities = []; }
        try { r.ideal_tenant_prefs = JSON.parse(r.ideal_tenant_prefs || '{}'); } catch { r.ideal_tenant_prefs = {}; }
        return r;
      });

      return res.json({ source: 'cache', listings: parsed, warning: 'Live listings unavailable — showing cached rooms' });
    }

    const saved = [];
    for (const l of result.listings) {
      if (!l.price) continue;
      const title = `Kamer in ${l.neighbourhood || 'Tilburg'} - €${l.price}/mnd`;
      await pool.query(
        `INSERT INTO rooms (title, description, neighbourhood, price, size, photos, source, verified)
         VALUES ($1,$2,$3,$4,$5,$6,'facebook',0) ON CONFLICT DO NOTHING`,
        [title, l.description, l.neighbourhood, l.price, l.size, JSON.stringify(l.photos || [])]
      );
      saved.push({ title, ...l });
    }

    res.json({ source: 'live', listings: saved });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
