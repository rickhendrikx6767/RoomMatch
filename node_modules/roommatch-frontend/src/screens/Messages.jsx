import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../App.jsx';
import StatusBar from '../components/StatusBar.jsx';
import NavBar from '../components/NavBar.jsx';

export default function Messages() {
  const nav = useNavigate();
  const { user } = useAuth();
  const [convs, setConvs] = useState([]);
  const [loading, setLoading] = useState(true);
  const totalUnread = convs.reduce((a, c) => a + (c.unread_count || 0), 0);

  useEffect(() => {
    api.messages.list()
      .then(setConvs)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  function formatTime(ts) {
    if (!ts) return '';
    const d = new Date(ts);
    const now = new Date();
    const diff = now - d;
    if (diff < 60000) return 'nu';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}u`;
    return d.toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' });
  }

  return (
    <div className="screen" style={{ background: '#f8f9ff' }}>
      <StatusBar />
      <div style={{ padding: '12px 20px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ fontSize: 22, fontWeight: 900, color: '#1a1a2e' }}>
          Berichten
          {totalUnread > 0 && (
            <span style={{ marginLeft: 8, background: '#FF6B6B', color: '#fff', borderRadius: '50%', width: 22, height: 22, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700 }}>
              {totalUnread}
            </span>
          )}
        </div>
      </div>

      <div className="scroll-content">
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px 0', color: '#888' }}>Laden...</div>
        ) : convs.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: '#888' }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>💬</div>
            <div style={{ fontWeight: 700, fontSize: 18, color: '#1a1a2e', marginBottom: 8 }}>Geen berichten</div>
            <div style={{ fontSize: 14, lineHeight: 1.5, marginBottom: 24 }}>
              Match met kamers om te kunnen chatten met verhuurders!
            </div>
            <button className="btn-primary" style={{ maxWidth: 200, margin: '0 auto' }} onClick={() => nav('/swipe')}>
              Ontdekken
            </button>
          </div>
        ) : (
          convs.map(c => {
            const isSeeker = user?.role === 'seeker';
            const photo = isSeeker ? c.room_photos?.[0] : c.seeker_photos?.[0];
            const name = isSeeker ? c.room_title : c.seeker_name;
            const hasUnread = c.unread_count > 0;

            return (
              <div
                key={c.match_id}
                onClick={() => nav(`/chat/${c.match_id}`)}
                style={{ display: 'flex', gap: 14, padding: '14px 20px', background: '#fff', marginBottom: 2, cursor: 'pointer', borderBottom: '1px solid #f5f5f5' }}
              >
                <div style={{ width: 56, height: 56, borderRadius: 18, overflow: 'hidden', flexShrink: 0, position: 'relative' }}>
                  {photo ? (
                    <img src={photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={e => { e.target.src = 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=200'; }} />
                  ) : (
                    <div style={{ width: '100%', height: '100%', background: '#f0eeff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>
                      {isSeeker ? '🏠' : '👤'}
                    </div>
                  )}
                  <div style={{ position: 'absolute', bottom: 2, right: 2, width: 10, height: 10, borderRadius: 5, background: '#4CAF50', border: '2px solid #fff' }} />
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 }}>
                    <div style={{ fontWeight: hasUnread ? 800 : 600, fontSize: 15, color: '#1a1a2e', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 160 }}>{name}</div>
                    <div style={{ fontSize: 11, color: '#bbb', flexShrink: 0 }}>{formatTime(c.last_message_at)}</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ fontSize: 13, color: hasUnread ? '#333' : '#888', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 200, fontWeight: hasUnread ? 600 : 400 }}>
                      {c.last_message || 'Klik om te chatten! 👋'}
                    </div>
                    {hasUnread && (
                      <span style={{ background: '#FF6B6B', color: '#fff', borderRadius: '50%', minWidth: 20, height: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, flexShrink: 0 }}>
                        {c.unread_count}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <NavBar unreadCount={totalUnread} />
    </div>
  );
}
