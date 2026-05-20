import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import StatusBar from '../components/StatusBar.jsx';
import NavBar from '../components/NavBar.jsx';

export default function Liked() {
  const nav = useNavigate();
  const [tab, setTab] = useState('mine');
  const [matches, setMatches] = useState([]);
  const [likedMe, setLikedMe] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.matches.list(), api.matches.likedMe()])
      .then(([m, l]) => { setMatches(m); setLikedMe(l); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  function StatusBadge({ status }) {
    const colors = { Matched: '#4CAF50', Pending: '#FF8E53' };
    return (
      <span style={{ background: colors[status] + '20', color: colors[status], borderRadius: 10, padding: '3px 8px', fontSize: 11, fontWeight: 700 }}>
        {status}
      </span>
    );
  }

  return (
    <div className="screen" style={{ background: '#f8f9ff' }}>
      <StatusBar />
      <div style={{ padding: '12px 20px', display: 'flex', alignItems: 'center' }}>
        <button onClick={() => nav(-1)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 22, marginRight: 12, color: '#1a1a2e' }}>←</button>
        <div style={{ fontSize: 20, fontWeight: 900, color: '#1a1a2e' }}>❤️ Likes</div>
      </div>

      <div style={{ display: 'flex', margin: '0 20px 16px', background: '#f0f0f5', borderRadius: 16, padding: 4 }}>
        {[['mine', '❤️ Door mij geliket'], ['me', '💜 Zij liken mij']].map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            style={{ flex: 1, padding: '10px 0', borderRadius: 12, border: 'none', background: tab === key ? '#fff' : 'transparent', fontWeight: 700, fontSize: 13, color: tab === key ? '#7B61FF' : '#888', cursor: 'pointer', boxShadow: tab === key ? '0 2px 8px rgba(0,0,0,0.08)' : 'none', transition: 'all 0.2s' }}
          >{label}</button>
        ))}
      </div>

      <div className="scroll-content" style={{ padding: '0 20px' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px 0', color: '#888' }}>Laden...</div>
        ) : tab === 'mine' ? (
          matches.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 0', color: '#888' }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>💔</div>
              <div style={{ fontWeight: 700, color: '#1a1a2e' }}>Nog geen likes</div>
              <div style={{ fontSize: 14, marginTop: 8 }}>Swipe rechts op kamers die je leuk vindt!</div>
              <button className="btn-primary" style={{ maxWidth: 200, margin: '24px auto 0' }} onClick={() => nav('/swipe')}>
                Ontdekken
              </button>
            </div>
          ) : (
            matches.map(m => {
              const photo = m.room_photos?.[0];
              return (
                <div
                  key={m.id}
                  onClick={() => nav(`/room/${m.room_id}`)}
                  style={{ display: 'flex', gap: 14, padding: 16, background: '#fff', borderRadius: 20, marginBottom: 12, cursor: 'pointer', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}
                >
                  <div style={{ width: 70, height: 70, borderRadius: 16, overflow: 'hidden', flexShrink: 0 }}>
                    {photo ? <img src={photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={e => { e.target.src = 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=200'; }} /> : <div style={{ width: '100%', height: '100%', background: '#f0eeff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>🏠</div>}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 2 }}>{m.room_title}</div>
                    <div style={{ fontSize: 13, color: '#888', marginBottom: 6 }}>€{m.price}/mnd · {m.neighbourhood}</div>
                    <StatusBadge status="Pending" />
                  </div>
                </div>
              );
            })
          )
        ) : (
          likedMe.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 0', color: '#888' }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>🔒</div>
              <div style={{ fontWeight: 700, color: '#1a1a2e' }}>Niemand heeft je nog geliket</div>
              <div style={{ fontSize: 14, marginTop: 8, lineHeight: 1.5 }}>Als verhuurders jou liken, zie je ze hier. Upgrade naar Premium om direct te zien wie jou liket!</div>
              <button className="btn-primary" style={{ maxWidth: 220, margin: '24px auto 0' }} onClick={() => nav('/account')}>
                👑 Premium worden
              </button>
            </div>
          ) : (
            <div>
              <div style={{ fontSize: 13, color: '#888', marginBottom: 16, textAlign: 'center' }}>
                {likedMe.length} persoon/personen liken jou! Upgrade om ze te zien.
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                {likedMe.map((s, i) => (
                  <div key={s.id || i} style={{ borderRadius: 20, overflow: 'hidden', position: 'relative', height: 160, boxShadow: '0 4px 16px rgba(0,0,0,0.1)' }}>
                    <div style={{ width: '100%', height: '100%', background: '#f0eeff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, filter: 'blur(12px)' }}>
                      👤
                    </div>
                    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(123,97,255,0.3)', flexDirection: 'column', gap: 4 }}>
                      <span style={{ fontSize: 24 }}>🔒</span>
                      <span style={{ color: '#fff', fontSize: 11, fontWeight: 700 }}>Premium</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        )}
      </div>

      <NavBar />
    </div>
  );
}
