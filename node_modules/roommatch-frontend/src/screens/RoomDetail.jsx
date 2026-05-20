import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../App.jsx';
import MatchScorePanel from '../components/MatchScorePanel.jsx';
import StatusBar from '../components/StatusBar.jsx';

export default function RoomDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const { user } = useAuth();
  const [room, setRoom] = useState(null);
  const [imgIdx, setImgIdx] = useState(0);
  const [liked, setLiked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showPanel, setShowPanel] = useState(false);

  useEffect(() => {
    api.rooms.get(id).then(r => { setRoom(r); setLoading(false); }).catch(() => setLoading(false));
  }, [id]);

  async function handleLike() {
    if (!room) return;
    setLiked(!liked);
    try {
      const result = await api.swipes.swipe({ targetId: room.id, targetType: 'room', action: liked ? 'dislike' : 'like' });
      if (result.matchCreated) {
        nav(`/match-anim/${result.matchId}`, { state: { room } });
      }
    } catch {}
  }

  if (loading) {
    return (
      <div className="screen" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ color: '#888' }}>Laden...</div>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="screen" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ color: '#888' }}>Kamer niet gevonden</div>
      </div>
    );
  }

  const photos = Array.isArray(room.photos) && room.photos.length > 0 ? room.photos : ['https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800'];
  const amenities = Array.isArray(room.amenities) ? room.amenities : [];

  return (
    <div className="screen">
      <div style={{ position: 'relative', height: 320, flexShrink: 0, overflow: 'hidden' }}>
        <img
          src={photos[imgIdx]}
          alt={room.title}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          onError={e => { e.target.src = 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=600'; }}
        />

        <button
          onClick={() => nav(-1)}
          style={{ position: 'absolute', top: 52, left: 16, width: 40, height: 40, borderRadius: 20, background: 'rgba(255,255,255,0.88)', border: 'none', cursor: 'pointer', fontSize: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)' }}
        >←</button>

        <button
          onClick={handleLike}
          style={{ position: 'absolute', top: 52, right: 16, width: 40, height: 40, borderRadius: 20, background: 'rgba(255,255,255,0.88)', border: 'none', cursor: 'pointer', fontSize: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)' }}
        >{liked ? '❤️' : '🤍'}</button>

        {photos.length > 1 && (
          <>
            <div style={{ position: 'absolute', bottom: 12, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 6 }}>
              {photos.map((_, i) => (
                <div key={i} onClick={() => setImgIdx(i)} style={{ width: i === imgIdx ? 20 : 6, height: 6, borderRadius: 3, background: i === imgIdx ? '#fff' : 'rgba(255,255,255,0.5)', cursor: 'pointer', transition: 'all 0.2s' }} />
              ))}
            </div>
            <div style={{ position: 'absolute', bottom: 10, right: 16, background: 'rgba(0,0,0,0.5)', color: '#fff', borderRadius: 10, padding: '2px 8px', fontSize: 12, fontWeight: 600 }}>
              {imgIdx + 1} / {photos.length}
            </div>
            {imgIdx > 0 && (
              <button onClick={() => setImgIdx(i => i - 1)} style={{ position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)', background: 'rgba(0,0,0,0.3)', border: 'none', borderRadius: '50%', width: 36, height: 36, color: '#fff', fontSize: 18, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>‹</button>
            )}
            {imgIdx < photos.length - 1 && (
              <button onClick={() => setImgIdx(i => i + 1)} style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', background: 'rgba(0,0,0,0.3)', border: 'none', borderRadius: '50%', width: 36, height: 36, color: '#fff', fontSize: 18, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>›</button>
            )}
          </>
        )}
      </div>

      <div className="scroll-content" style={{ padding: '20px 20px 0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
          <div>
            <div style={{ fontSize: 20, fontWeight: 900, color: '#1a1a2e', marginBottom: 2 }}>{room.title}</div>
            <div style={{ fontSize: 14, color: '#888' }}>📍 {room.neighbourhood}</div>
          </div>
          <div style={{ background: 'linear-gradient(135deg, #FF6B6B, #FF8E53)', color: '#fff', borderRadius: 12, padding: '8px 14px', fontWeight: 800, fontSize: 16, textAlign: 'right' }}>
            €{room.price}<span style={{ fontSize: 11, fontWeight: 600 }}>/mnd</span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
          {room.size && <div style={{ background: '#f8f9ff', borderRadius: 10, padding: '6px 12px', fontSize: 13, fontWeight: 600 }}>📐 {room.size}m²</div>}
          {room.housemates !== undefined && <div style={{ background: '#f8f9ff', borderRadius: 10, padding: '6px 12px', fontSize: 13, fontWeight: 600 }}>👥 {room.housemates === 0 ? 'Alleen' : `${room.housemates} huisgenoten`}</div>}
          {room.available_from && <div style={{ background: '#f8f9ff', borderRadius: 10, padding: '6px 12px', fontSize: 13, fontWeight: 600 }}>📅 Vanaf {room.available_from}</div>}
        </div>

        {room.description && (
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 6 }}>Over deze kamer</div>
            <div style={{ fontSize: 14, color: '#555', lineHeight: 1.6 }}>{room.description}</div>
          </div>
        )}

        {amenities.length > 0 && (
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 8 }}>Voorzieningen</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {amenities.map(a => (
                <span key={a} style={{ background: '#f0eeff', color: '#7B61FF', borderRadius: 12, padding: '5px 12px', fontSize: 13, fontWeight: 600 }}>{a}</span>
              ))}
            </div>
          </div>
        )}

        <div style={{ marginBottom: 16 }}>
          <button
            onClick={() => setShowPanel(p => !p)}
            style={{ width: '100%', padding: '14px 20px', background: '#f0eeff', borderRadius: 16, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontWeight: 700, fontSize: 15, color: '#7B61FF' }}
          >
            <span>⭐ Matchscore & AI Analyse</span>
            <span>{showPanel ? '▲' : '▼'}</span>
          </button>
          {showPanel && <MatchScorePanel room={room} />}
        </div>

        <div style={{ height: 20 }} />
      </div>

      <div style={{ padding: '12px 20px 20px', flexShrink: 0, borderTop: '1px solid #f0f0f0', display: 'flex', gap: 12 }}>
        <button
          onClick={handleLike}
          style={{ flex: 1, padding: '14px 0', borderRadius: 16, border: `2px solid ${liked ? '#FF6B6B' : '#eee'}`, background: liked ? '#FF6B6B15' : '#fff', color: liked ? '#FF6B6B' : '#888', fontWeight: 700, cursor: 'pointer', fontSize: 15 }}
        >{liked ? '❤️ Geliket' : '🤍 Liken'}</button>
        <button
          onClick={() => nav('/messages')}
          style={{ flex: 2, padding: '14px 0', borderRadius: 16, background: 'linear-gradient(135deg, #FF6B6B, #FF8E53)', color: '#fff', border: 'none', fontWeight: 700, cursor: 'pointer', fontSize: 15 }}
        >💬 Bekijk woning</button>
      </div>
    </div>
  );
}
