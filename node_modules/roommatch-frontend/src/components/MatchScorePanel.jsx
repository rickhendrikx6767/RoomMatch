import React, { useState, useEffect, useRef } from 'react';
import { api } from '../api.js';
import { useAuth } from '../App.jsx';

const PREF_ICONS = { cleanliness: '✨', sleep: '🌙', social: '💬', guests: '🚪', study: '📚' };
const PREF_LABELS = { cleanliness: 'Netheid', sleep: 'Slaapritme', social: 'Sociaal', guests: 'Bezoek', study: 'Studiesfeer' };
const WEIGHTS = [1.45, 1.25, 1.0, 0.82, 0.65];

function calcScore(seekerPrefs, roomPrefs, order) {
  const keys = order?.length === 5 ? order : Object.keys(PREF_ICONS);
  let weighted = 0, totalW = 0;
  keys.forEach((key, i) => {
    const w = WEIGHTS[i] || 0.65;
    const s = seekerPrefs?.[key] ?? 50;
    const r = roomPrefs?.[key] ?? 50;
    weighted += (100 - Math.abs(s - r)) * w;
    totalW += w;
  });
  return Math.round(weighted / totalW);
}

function ScoreCircle({ score }) {
  const circumference = 2 * Math.PI * 45;
  const offset = circumference - (score / 100) * circumference;
  const color = score >= 80 ? '#4CAF50' : score >= 60 ? '#FF8E53' : '#FF6B6B';

  return (
    <div style={{ position: 'relative', width: 120, height: 120, margin: '0 auto 16px' }}>
      <svg width="120" height="120" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r="45" fill="none" stroke="#f0f0f0" strokeWidth="10" />
        <circle
          cx="60" cy="60" r="45" fill="none"
          stroke={color} strokeWidth="10"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform="rotate(-90 60 60)"
          style={{ transition: 'stroke-dashoffset 1s ease' }}
        />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
        <span style={{ fontSize: 26, fontWeight: 900, color }}>{score}%</span>
      </div>
    </div>
  );
}

function PriorityDragger({ order, setOrder }) {
  const [dragging, setDragging] = useState(null);
  const [over, setOver] = useState(null);

  function handleDrop(key) {
    if (dragging === null || dragging === key) return;
    const newOrder = [...order];
    const fromIdx = newOrder.indexOf(dragging);
    const toIdx = newOrder.indexOf(key);
    newOrder.splice(fromIdx, 1);
    newOrder.splice(toIdx, 0, dragging);
    setOrder(newOrder);
    setDragging(null);
    setOver(null);
  }

  return (
    <div>
      <div style={{ fontSize: 12, color: '#888', fontWeight: 600, marginBottom: 10, textAlign: 'center' }}>
        ↕ Sleep je dealbreakers — hogere items tellen zwaarder mee
      </div>
      {order.map((key, i) => (
        <div
          key={key}
          draggable
          onDragStart={() => setDragging(key)}
          onDragOver={e => { e.preventDefault(); setOver(key); }}
          onDrop={() => handleDrop(key)}
          onDragEnd={() => { setDragging(null); setOver(null); }}
          style={{
            display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px',
            borderRadius: 12, marginBottom: 6, cursor: 'grab',
            background: over === key ? '#f0eeff' : '#f8f9ff',
            border: `2px solid ${over === key ? '#7B61FF' : 'transparent'}`,
            transition: 'all 0.15s',
          }}
        >
          <span style={{ fontSize: 16 }}>{PREF_ICONS[key]}</span>
          <span style={{ flex: 1, fontWeight: 600, fontSize: 14 }}>{PREF_LABELS[key]}</span>
          <span style={{ fontSize: 11, color: '#bbb', fontWeight: 700 }}>#{i + 1}</span>
          <span style={{ color: '#bbb', fontSize: 18 }}>⠿</span>
        </div>
      ))}
    </div>
  );
}

export default function MatchScorePanel({ room }) {
  const { user } = useAuth();
  const [tab, setTab] = useState('match');
  const [aiData, setAiData] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);

  const seekerPrefs = user?.preferences || {};
  const roomPrefs = room?.ideal_tenant_prefs || {};
  const [order, setOrder] = useState(user?.priority_order?.length === 5 ? user.priority_order : Object.keys(PREF_ICONS));

  const score = calcScore(seekerPrefs, roomPrefs, order);

  const vibeLabel = score >= 85 ? '🔥 Perfecte match' : score >= 70 ? '💜 Sterke klik' : score >= 55 ? '👍 Veelbelovend' : '🤔 Misschien';
  const vibeBg = score >= 85 ? '#4CAF50' : score >= 70 ? '#7B61FF' : score >= 55 ? '#FF8E53' : '#FF6B6B';

  useEffect(() => {
    if (tab === 'advisor' && !aiData && room && user) {
      loadAI();
    }
  }, [tab, room, user]);

  async function loadAI() {
    setAiLoading(true);
    try {
      const data = await api.ai.matchScore(user.id, room.id);
      setAiData(data);
    } catch {
      setAiData({
        score,
        vibe_label: vibeLabel,
        biggest_green_flag: 'Jullie leefstijlen lijken goed op elkaar aan te sluiten.',
        things_to_discuss: ['Schoonmaakschema', 'Bezoekersregels'],
        advisor_tip: 'Plan een kennismakingsgesprek om te zien of de klik er ook in persoon is.',
        swipe_verdict: 'Zeker de moeite waard!'
      });
    } finally {
      setAiLoading(false);
    }
  }

  const TABS = [['match', 'Match'], ['advisor', 'Advisor'], ['faq', 'FAQ']];

  return (
    <div style={{ background: '#fff', borderRadius: '24px 24px 0 0', overflow: 'hidden' }}>
      <div style={{ display: 'flex', borderBottom: '1px solid #f0f0f0' }}>
        {TABS.map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            style={{
              flex: 1, padding: '14px 0', border: 'none', background: 'none',
              fontWeight: 700, fontSize: 14, cursor: 'pointer',
              color: tab === key ? '#7B61FF' : '#999',
              borderBottom: `3px solid ${tab === key ? '#7B61FF' : 'transparent'}`,
              transition: 'all 0.2s',
            }}
          >{label}</button>
        ))}
      </div>

      <div style={{ padding: '20px 20px', maxHeight: 400, overflowY: 'auto' }}>
        {tab === 'match' && (
          <div>
            <ScoreCircle score={score} />
            <div style={{ textAlign: 'center', marginBottom: 20 }}>
              <span style={{ background: vibeBg, color: '#fff', borderRadius: 20, padding: '6px 16px', fontSize: 14, fontWeight: 700 }}>
                {vibeLabel}
              </span>
            </div>

            {Object.entries(PREF_ICONS).map(([key, icon]) => {
              const s = seekerPrefs[key] ?? 50;
              const r = roomPrefs[key] ?? 50;
              const match = 100 - Math.abs(s - r);
              const color = match >= 80 ? '#4CAF50' : match >= 60 ? '#FF8E53' : '#FF6B6B';
              return (
                <div key={key} style={{ marginBottom: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: 13 }}>
                    <span style={{ fontWeight: 600 }}>{icon} {PREF_LABELS[key]}</span>
                    <span style={{ fontWeight: 700, color }}>{match}%</span>
                  </div>
                  <div style={{ height: 6, background: '#f0f0f0', borderRadius: 3, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${match}%`, background: color, borderRadius: 3, transition: 'width 0.8s ease' }} />
                  </div>
                </div>
              );
            })}

            <div style={{ marginTop: 20, paddingTop: 20, borderTop: '1px solid #f0f0f0' }}>
              <PriorityDragger order={order} setOrder={setOrder} />
            </div>
          </div>
        )}

        {tab === 'advisor' && (
          <div>
            {aiLoading ? (
              <div style={{ textAlign: 'center', padding: '40px 0' }}>
                <div style={{ fontSize: 32, marginBottom: 12 }}>🤖</div>
                <div style={{ color: '#888', fontSize: 14 }}>AI-adviseur analyseert de match...</div>
                <div style={{ marginTop: 16 }}>
                  {[1,2,3].map(i => (
                    <div key={i} style={{ height: 14, background: '#f0f0f0', borderRadius: 7, marginBottom: 8, width: `${70 + i * 10}%`, animation: 'pulse 1.5s infinite' }} />
                  ))}
                </div>
              </div>
            ) : aiData ? (
              <div>
                <ScoreCircle score={aiData.score} />
                <div style={{ textAlign: 'center', marginBottom: 20 }}>
                  <span style={{ background: '#7B61FF', color: '#fff', borderRadius: 20, padding: '6px 16px', fontSize: 14, fontWeight: 700 }}>
                    {aiData.vibe_label}
                  </span>
                </div>

                <div style={{ background: '#f0fff4', borderRadius: 16, padding: 16, marginBottom: 16 }}>
                  <div style={{ fontWeight: 700, fontSize: 13, color: '#4CAF50', marginBottom: 6 }}>🟢 Grootste voordeel</div>
                  <div style={{ fontSize: 14, color: '#333', lineHeight: 1.5 }}>{aiData.biggest_green_flag}</div>
                </div>

                <div style={{ background: '#fff8f0', borderRadius: 16, padding: 16, marginBottom: 16 }}>
                  <div style={{ fontWeight: 700, fontSize: 13, color: '#FF8E53', marginBottom: 8 }}>💬 Bespreek dit</div>
                  {(aiData.things_to_discuss || []).map((t, i) => (
                    <div key={i} style={{ fontSize: 14, color: '#333', marginBottom: 4 }}>• {t}</div>
                  ))}
                </div>

                <div style={{ background: '#f8f0ff', borderRadius: 16, padding: 16, marginBottom: 16 }}>
                  <div style={{ fontWeight: 700, fontSize: 13, color: '#7B61FF', marginBottom: 6 }}>🤖 AI Tip</div>
                  <div style={{ fontSize: 14, color: '#333', lineHeight: 1.5 }}>{aiData.advisor_tip}</div>
                </div>

                <div style={{ textAlign: 'center', fontStyle: 'italic', fontSize: 14, color: '#888', padding: '8px 0' }}>
                  "{aiData.swipe_verdict}"
                </div>
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '40px 0', color: '#888' }}>
                <button className="btn-primary" onClick={loadAI} style={{ maxWidth: 200, margin: '0 auto' }}>
                  AI Analyse starten
                </button>
              </div>
            )}
          </div>
        )}

        {tab === 'faq' && (
          <div>
            {[
              ['Wat is de matchscore?', 'De matchscore berekent hoe goed jouw leefstijl aansluit bij die van de kamer. Hoe hoger, hoe beter de verwachte match.'],
              ['Hoe werkt het matchen?', 'Als jij een kamer liket EN de verhuurder jou goedkeurt, krijgen jullie een match en kunnen jullie chatten.'],
              ['Is de kamer nog beschikbaar?', 'Neem contact op via de chatfunctie om de actuele beschikbaarheid te bevestigen.'],
              ['Kan ik de kamer bezichtigen?', 'Ja! Stuur een berichtje via de chat om een bezichtigingsafspraak te maken.'],
              ['Wat zijn de kosten?', 'De vermelde prijs is de maandelijkse huur. Vraag de verhuurder naar bijkomende kosten zoals gas, water en licht.'],
            ].map(([q, a]) => (
              <div key={q} style={{ marginBottom: 16, padding: 16, background: '#f8f9ff', borderRadius: 16 }}>
                <div style={{ fontWeight: 700, fontSize: 14, color: '#1a1a2e', marginBottom: 6 }}>❓ {q}</div>
                <div style={{ fontSize: 13, color: '#666', lineHeight: 1.5 }}>{a}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
