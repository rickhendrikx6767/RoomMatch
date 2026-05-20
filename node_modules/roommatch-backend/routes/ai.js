const express = require('express');
const Anthropic = require('@anthropic-ai/sdk');
const { pool } = require('../db');
const { requireAuth } = require('../auth');

const router = express.Router();
const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// Pricing for claude-sonnet-4-20250514 (per token)
const INPUT_COST  = 3.0  / 1_000_000;  // $3 per million input tokens
const OUTPUT_COST = 15.0 / 1_000_000;  // $15 per million output tokens
const BUDGET_CAP  = 5.00;              // hard stop at $5 total

async function getTotalSpend() {
  const { rows } = await pool.query('SELECT COALESCE(SUM(cost_usd), 0) as total FROM ai_usage');
  return parseFloat(rows[0].total);
}

async function recordUsage(inputTokens, outputTokens) {
  const cost = inputTokens * INPUT_COST + outputTokens * OUTPUT_COST;
  await pool.query(
    'INSERT INTO ai_usage (input_tokens, output_tokens, cost_usd) VALUES ($1,$2,$3)',
    [inputTokens, outputTokens, cost]
  );
  return cost;
}

// Public endpoint so the frontend can show remaining budget
router.get('/budget', requireAuth, async (req, res) => {
  try {
    const spent = await getTotalSpend();
    res.json({
      spent: Math.round(spent * 10000) / 10000,
      cap: BUDGET_CAP,
      remaining: Math.max(0, BUDGET_CAP - spent),
      exhausted: spent >= BUDGET_CAP,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/match-score', requireAuth, async (req, res) => {
  try {
    const { seekerId, roomId } = req.body;
    if (!seekerId || !roomId) return res.status(400).json({ error: 'seekerId and roomId required' });

    // Check budget before calling the API
    const spent = await getTotalSpend();
    if (spent >= BUDGET_CAP) {
      return res.status(402).json({
        error: 'budget_exhausted',
        message: 'De AI-adviseur is tijdelijk niet beschikbaar (budget bereikt).',
        fallback: buildFallback(null, null),
      });
    }

    const { rows: [seeker] } = await pool.query('SELECT * FROM users WHERE id = $1', [seekerId]);
    const { rows: [room] } = await pool.query('SELECT * FROM rooms WHERE id = $1', [roomId]);
    if (!seeker || !room) return res.status(404).json({ error: 'Not found' });

    let seekerPrefs = {};
    let roomPrefs = {};
    try { seekerPrefs = JSON.parse(seeker.preferences || '{}'); } catch {}
    try { roomPrefs = JSON.parse(room.ideal_tenant_prefs || '{}'); } catch {}

    const prompt = `You are a student housing matchmaker AI for Tilburg, Netherlands. Analyze this match.

SEEKER: ${seeker.name || 'Student'}, ${seeker.age || '?'} jaar
Bio: ${seeker.bio || 'geen bio'}
Voorkeuren (0-100): netheid=${seekerPrefs.cleanliness??50}, slaap=${seekerPrefs.sleep??50}, sociaal=${seekerPrefs.social??50}, bezoek=${seekerPrefs.guests??50}, studie=${seekerPrefs.study??50}
Budget: €${seeker.budget_min||300}–€${seeker.budget_max||700}/mnd

KAMER: ${room.title}, ${room.neighbourhood}, €${room.price}/mnd, ${room.size||'?'}m², ${room.housemates} huisgenoten
Omschrijving: ${(room.description||'').slice(0,200)}
Ideale huurder: netheid=${roomPrefs.cleanliness??50}, slaap=${roomPrefs.sleep??50}, sociaal=${roomPrefs.social??50}, bezoek=${roomPrefs.guests??50}, studie=${roomPrefs.study??50}

Return ONLY valid JSON, no markdown:
{"score":<0-100>,"vibe_label":"<2-4 woorden>","biggest_green_flag":"<1 zin>","things_to_discuss":["<topic>","<topic>"],"advisor_tip":"<2-3 zinnen advies>","swipe_verdict":"<1 grappige zin>"}`;

    const message = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 400,
      messages: [{ role: 'user', content: prompt }],
    });

    // Record actual token usage for accurate cost tracking
    await recordUsage(message.usage.input_tokens, message.usage.output_tokens);

    const text = message.content[0].text.trim();
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No JSON in response');
    res.json(JSON.parse(jsonMatch[0]));

  } catch (err) {
    if (err.message === 'budget_exhausted') return; // already responded
    console.error('AI match error:', err.message);
    res.json(buildFallback());
  }
});

function buildFallback() {
  return {
    score: 75,
    vibe_label: 'Veelbelovende match',
    biggest_green_flag: 'Jullie leefstijlen lijken goed op elkaar aan te sluiten.',
    things_to_discuss: ['Schoonmaakschema', 'Bezoekersregels'],
    advisor_tip: 'Plan een kennismakingsgesprek om te zien of de klik er ook in persoon is. Vraag naar dagelijkse routines en verwachtingen.',
    swipe_verdict: 'Zeker de moeite waard om verder te verkennen! 🏡',
  };
}

module.exports = router;
