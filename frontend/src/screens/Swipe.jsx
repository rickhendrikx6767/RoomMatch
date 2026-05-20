import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../App.jsx';
import SwipeCard from '../components/SwipeCard.jsx';
import NavBar from '../components/NavBar.jsx';
import StatusBar from '../components/StatusBar.jsx';

export default function Swipe() {
  const nav = useNavigate();
  const { user } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [idx, setIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');
  const [unread, setUnread] = useState(0);
  const [filterOpen, setFilterOpen] = useState(false);
  const [filter, setFilter] = useState({ budget_max: '', neighbourhood: '' });

  useEffect(() => {
    loadRooms();
    loadUnread();
  }, []);

  async function loadRooms() {
    setLoading(true);
    try {
      const params = {};
      if (filter.budget_max) params.budget_max = filter.budget_max;
      if (filter.neighbourhood) params.neighbourhood = filter.neighbourhood;
      const data = await api.rooms.list(params);
      setRooms(data);
      setIdx(0);
    } catch {
      showToast('Kan kamers niet laden');
    } finally {
      setLoading(false);
    }
  }

  async function loadUnread() {
    try {
      const convs = await api.messages.list();
      setUnread(convs.reduce((acc, c) => acc + (c.unread_count || 0), 0));
    } catch {}
  }

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  }

  async function handleSwipe(action) {
    const room = rooms[idx];
    if (!room) return;

    try {
      const result = await api.swipes.swipe({ targetId: room.id, targetType: 'room', action });
      if (result.matchCreated) {
        nav(`/match-anim/${result.matchId}`, { state: { room } });
        return;
      }
    } catch {}

    if (action === 'like') showToast('❤️ Geliket!');
    else if (action === 'superlike') showToast('⭐ Super like!');

    setIdx(i => i + 1);
  }

  const current = rooms[idx];
  const next = rooms[idx + 1];
  const afterNext = rooms[idx + 2];

  const NEIGHBOURHOODS = ['', 'Centrum', 'Noord', 'West', 'Reeshof', 'Broekhoven', 'Quirijnstok'];

  return (
    <div className="screen" style={{ background: '#f8f9ff' }}>
      <StatusBar />

      {toast && <div className="toast">{toast}</div>}

      <div style={{ padding: '12px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
        <div style={{ fontSize: 22, fontWeight: 900, color: '#1a1a2e' }}>Room<span style={{ color: '#FF6B6B' }}>Match</span></div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={() => setFilterOpen(true)} style={{ width: 40, height: 40, borderRadius: 20, background: '#fff', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', fontSize: 18 }}>
            🔍
          </button>
          <button onClick={() => nav('/liked')} style={{ width: 40, height: 40, borderRadius: 20, background: '#fff', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', fontSize: 18 }}>
            ❤️
          </button>
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
        {loading ? (
          <div style={{ textAlign: 'center', color: '#888' }}>
            <div style={{ fontSize: 40, marginBottom: 16 }}>🔍</div>
            <div>Kamers laden...</div>
          </div>
        ) : !current ? (
          <div style={{ textAlign: 'center', padding: 32, color: '#888' }}>
            <div style={{ fontSize: 60, marginBottom: 16 }}>🏠</div>
            <div style={{ fontWeight: 700, fontSize: 18, color: '#1a1a2e', marginBottom: 8 }}>Geen kamers meer!</div>
            <div style={{ marginBottom: 24 }}>Je hebt alle kamers bekeken</div>
            <button className="btn-primary" style={{ maxWidth: 200, margin: '0 auto' }} onClick={() => { setIdx(0); }}>
              Opnieuw bekijken
            </button>
          </div>
        ) : (
          <>
            {afterNext && (
              <div style={{ position: 'absolute', width: 320, height: 440, borderRadius: 24, overflow: 'hidden', boxShadow: '0 10px 40px rgba(0,0,0,0.12)', transform: 'translateY(20px) scale(0.92)', zIndex: 1 }}>
                <img src={afterNext.photos?.[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={e => { e.target.src = 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=600'; }} />
              </div>
            )}
            {next && (
              <div style={{ position: 'absolute', width: 320, height: 440, borderRadius: 24, overflow: 'hidden', boxShadow: '0 10px 40px rgba(0,0,0,0.12)', transform: 'translateY(10px) scale(0.96)', zIndex: 2 }}>
                <img src={next.photos?.[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={e => { e.target.src = 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=600'; }} />
              </div>
            )}
            <SwipeCard
              key={current.id}
              room={current}
              onSwipe={handleSwipe}
              onClick={() => nav(`/room/${current.id}`)}
              style={{ zIndex: 3 }}
            />
          </>
        )}
      </div>

      {current && (
        <div style={{ padding: '16px 40px 8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24, flexShrink: 0 }}>
          <button
            onClick={() => handleSwipe('dislike')}
            style={{ width: 56, height: 56, borderRadius: 28, background: '#fff', border: '2px solid #FF6B6B', fontSize: 24, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 15px rgba(255,107,107,0.2)' }}
          >✕</button>
          <button
            onClick={() => handleSwipe('superlike')}
            style={{ width: 48, height: 48, borderRadius: 24, background: '#fff', border: '2px solid #7B61FF', fontSize: 20, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 15px rgba(123,97,255,0.2)' }}
          >⭐</button>
          <button
            onClick={() => handleSwipe('like')}
            style={{ width: 56, height: 56, borderRadius: 28, background: 'linear-gradient(135deg, #FF6B6B, #FF8E53)', border: 'none', fontSize: 24, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 15px rgba(255,107,107,0.4)' }}
          >❤️</button>
        </div>
      )}

      <NavBar unreadCount={unread} />

      {filterOpen && (
        <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 100, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
          <div style={{ background: '#fff', borderRadius: '24px 24px 0 0', padding: 24 }}>
            <div style={{ fontWeight: 800, fontSize: 18, marginBottom: 20 }}>🔍 Filter kamers</div>
            <div className="input-group">
              <label>Maximum budget (€)</label>
              <input type="number" placeholder="700" value={filter.budget_max} onChange={e => setFilter(p => ({ ...p, budget_max: e.target.value }))} />
            </div>
            <div className="input-group">
              <label>Buurt</label>
              <select value={filter.neighbourhood} onChange={e => setFilter(p => ({ ...p, neighbourhood: e.target.value }))}>
                {NEIGHBOURHOODS.map(n => <option key={n} value={n}>{n || 'Alle buurten'}</option>)}
              </select>
            </div>
            <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
              <button className="btn-secondary" style={{ flex: 1 }} onClick={() => { setFilter({ budget_max: '', neighbourhood: '' }); setFilterOpen(false); loadRooms(); }}>Reset</button>
              <button className="btn-primary" style={{ flex: 2 }} onClick={() => { setFilterOpen(false); loadRooms(); }}>Toepassen</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
