import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../App.jsx';
import StatusBar from '../components/StatusBar.jsx';
import NavBar from '../components/NavBar.jsx';

const PREF_ICONS = { cleanliness: '✨', sleep: '🌙', social: '💬', guests: '🚪', study: '📚' };
const PREF_LABELS = { cleanliness: 'Netheid', sleep: 'Slaapritme', social: 'Sociaal', guests: 'Bezoek', study: 'Studie' };

export default function ProviderDashboard() {
  const nav = useNavigate();
  const { user } = useAuth();
  const [seekers, setSeekers] = useState([]);
  const [idx, setIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    api.profiles.list().then(setSeekers).catch(() => {}).finally(() => setLoading(false));
    api.messages.list().then(convs => setUnread(convs.reduce((a, c) => a + (c.unread_count || 0), 0))).catch(() => {});
  }, []);

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  }

  async function handleSwipe(action) {
    const seeker = seekers[idx];
    if (!seeker) return;
    try {
      const result = await api.swipes.swipe({ targetId: seeker.id, targetType: 'seeker', action });
      if (result.matchCreated) {
        nav(`/match-anim/${result.matchId}`, { state: { room: null } });
        return;
      }
    } catch {}
    if (action === 'like') showToast('✅ Kandidaat goedgekeurd!');
    setIdx(i => i + 1);
  }

  const seeker = seekers[idx];

  return (
    <div className="screen" style={{ background: '#f8f9ff' }}>
      <StatusBar />

      {toast && <div className="toast">{toast}</div>}

      <div style={{ padding: '12px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
        <div style={{ fontSize: 20, fontWeight: 900, color: '#1a1a2e' }}>Room<span style={{ color: '#FF6B6B' }}>Match</span></div>
        <div style={{ fontSize: 13, color: '#888', fontWeight: 600 }}>🏠 Verhuurder</div>
      </div>

      <div style={{ padding: '0 20px 12px', flexShrink: 0 }}>
        <div style={{ fontWeight: 700, fontSize: 16, color: '#1a1a2e' }}>Kandidaten voor jouw kamer</div>
        <div style={{ fontSize: 13, color: '#888' }}>Swipe rechts op geschikte huurders</div>
      </div>

      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
        {loading ? (
          <div style={{ color: '#888', textAlign: 'center' }}>
            <div style={{ fontSize: 36, marginBottom: 8 }}>👥</div>
            <div>Kandidaten laden...</div>
          </div>
        ) : !seeker ? (
          <div style={{ textAlign: 'center', padding: 32, color: '#888' }}>
            <div style={{ fontSize: 60, marginBottom: 16 }}>🎉</div>
            <div style={{ fontWeight: 700, fontSize: 18, color: '#1a1a2e', marginBottom: 8 }}>Alle kandidaten bekeken!</div>
            <button className="btn-primary" style={{ maxWidth: 200, margin: '24px auto 0' }} onClick={() => setIdx(0)}>
              Opnieuw bekijken
            </button>
          </div>
        ) : (
          <div style={{ width: 320, background: '#fff', borderRadius: 24, overflow: 'hidden', boxShadow: '0 10px 40px rgba(0,0,0,0.15)' }}>
            <div style={{ height: 200, background: 'linear-gradient(135deg, #7B61FF, #9B81FF)', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {seeker.photos?.[0] ? (
                <img src={seeker.photos[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={e => { e.target.style.display = 'none'; }} />
              ) : (
                <span style={{ fontSize: 72 }}>👤</span>
              )}
            </div>
            <div style={{ padding: 20 }}>
              <div style={{ fontWeight: 800, fontSize: 20, marginBottom: 2 }}>{seeker.name || 'Anoniem'}</div>
              <div style={{ fontSize: 14, color: '#888', marginBottom: 12 }}>
                {seeker.age ? `${seeker.age} jaar` : ''}{seeker.gender ? ` · ${seeker.gender}` : ''}
                {seeker.budget_max ? ` · Max €${seeker.budget_max}/mnd` : ''}
              </div>

              {seeker.bio && (
                <div style={{ fontSize: 14, color: '#555', lineHeight: 1.5, marginBottom: 14 }}>{seeker.bio}</div>
              )}

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
                {Object.entries(PREF_ICONS).map(([key, icon]) => {
                  const val = seeker.preferences?.[key] ?? 50;
                  return (
                    <div key={key} style={{ background: '#f8f9ff', borderRadius: 10, padding: '4px 10px', fontSize: 12, fontWeight: 600 }}>
                      {icon} {PREF_LABELS[key]}: {val}
                    </div>
                  );
                })}
              </div>

              {seeker.neighbourhoods?.length > 0 && (
                <div style={{ fontSize: 13, color: '#888' }}>📍 {seeker.neighbourhoods.join(', ')}</div>
              )}
            </div>
          </div>
        )}
      </div>

      {seeker && (
        <div style={{ padding: '16px 60px 8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 32, flexShrink: 0 }}>
          <button
            onClick={() => handleSwipe('dislike')}
            style={{ width: 56, height: 56, borderRadius: 28, background: '#fff', border: '2px solid #FF6B6B', fontSize: 24, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 15px rgba(255,107,107,0.2)' }}
          >✕</button>
          <button
            onClick={() => handleSwipe('like')}
            style={{ width: 56, height: 56, borderRadius: 28, background: 'linear-gradient(135deg, #FF6B6B, #FF8E53)', border: 'none', fontSize: 24, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 15px rgba(255,107,107,0.4)' }}
          >✓</button>
        </div>
      )}

      <NavBar unreadCount={unread} />
    </div>
  );
}
