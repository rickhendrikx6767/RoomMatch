import React, { useRef, useState } from 'react';

const DRAG_THRESHOLD = 80;

export default function SwipeCard({ room, onSwipe, onClick, style = {} }) {
  const cardRef = useRef(null);
  const startX = useRef(0);
  const startY = useRef(0);
  const [dx, setDx] = useState(0);
  const [dragging, setDragging] = useState(false);

  const photos = Array.isArray(room.photos) ? room.photos : [];
  const cover = photos[0] || 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600';

  function onStart(x, y) {
    startX.current = x;
    startY.current = y;
    setDragging(true);
  }

  function onMove(x) {
    if (!dragging) return;
    setDx(x - startX.current);
  }

  function onEnd(x) {
    const delta = x - startX.current;
    setDragging(false);
    if (Math.abs(delta) > DRAG_THRESHOLD) {
      onSwipe(delta > 0 ? 'like' : 'dislike');
    } else {
      setDx(0);
    }
  }

  const rotation = dx / 12;
  const opacity = Math.max(0.3, 1 - Math.abs(dx) / 300);
  const likeOpacity = Math.min(1, dx / 60);
  const dislikeOpacity = Math.min(1, -dx / 60);

  return (
    <div
      ref={cardRef}
      className="swipe-card-wrapper"
      style={{
        position: 'absolute',
        width: 320, height: 440,
        transform: `translateX(${dx}px) rotate(${rotation}deg)`,
        transition: dragging ? 'none' : 'transform 0.3s ease',
        cursor: 'grab',
        zIndex: 10,
        ...style,
      }}
      onMouseDown={e => onStart(e.clientX, e.clientY)}
      onMouseMove={e => dragging && onMove(e.clientX)}
      onMouseUp={e => onEnd(e.clientX)}
      onMouseLeave={e => { if (dragging) onEnd(e.clientX); }}
      onTouchStart={e => onStart(e.touches[0].clientX, e.touches[0].clientY)}
      onTouchMove={e => onMove(e.touches[0].clientX)}
      onTouchEnd={e => onEnd(e.changedTouches[0].clientX)}
      onClick={() => { if (Math.abs(dx) < 5) onClick(); }}
    >
      <div style={{ width: '100%', height: '100%', borderRadius: 24, overflow: 'hidden', boxShadow: '0 10px 40px rgba(0,0,0,0.2)', position: 'relative' }}>
        <img
          src={cover}
          alt={room.title}
          style={{ width: '100%', height: '100%', objectFit: 'cover', pointerEvents: 'none' }}
          onError={e => { e.target.src = 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=600'; }}
          draggable={false}
        />

        {likeOpacity > 0.1 && (
          <div style={{ position: 'absolute', top: 30, left: 20, border: '4px solid #4CAF50', borderRadius: 8, padding: '4px 12px', opacity: likeOpacity, transform: 'rotate(-15deg)' }}>
            <span style={{ color: '#4CAF50', fontWeight: 900, fontSize: 28 }}>LIKE</span>
          </div>
        )}
        {dislikeOpacity > 0.1 && (
          <div style={{ position: 'absolute', top: 30, right: 20, border: '4px solid #FF6B6B', borderRadius: 8, padding: '4px 12px', opacity: dislikeOpacity, transform: 'rotate(15deg)' }}>
            <span style={{ color: '#FF6B6B', fontWeight: 900, fontSize: 28 }}>NOPE</span>
          </div>
        )}

        <div style={{
          position: 'absolute', bottom: 0, left: 0, right: 0,
          background: 'linear-gradient(transparent, rgba(0,0,0,0.8))',
          padding: '60px 20px 20px', color: '#fff',
        }}>
          <div style={{ fontWeight: 800, fontSize: 18, marginBottom: 4 }}>{room.title}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, fontSize: 14 }}>
            <span style={{ background: 'linear-gradient(135deg, #FF6B6B, #FF8E53)', borderRadius: 12, padding: '3px 10px', fontWeight: 700, fontSize: 13 }}>€{room.price}/mnd</span>
            <span style={{ opacity: 0.85 }}>📍 {room.neighbourhood}</span>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {room.size && <span style={{ background: 'rgba(255,255,255,0.2)', borderRadius: 10, padding: '2px 8px', fontSize: 12 }}>{room.size}m²</span>}
            {room.housemates > 0 && <span style={{ background: 'rgba(255,255,255,0.2)', borderRadius: 10, padding: '2px 8px', fontSize: 12 }}>{room.housemates} huisgenoten</span>}
            {room.match_score && <span style={{ background: 'rgba(123,97,255,0.8)', borderRadius: 10, padding: '2px 8px', fontSize: 12, fontWeight: 700 }}>⭐ {room.match_score}%</span>}
          </div>
        </div>
      </div>
    </div>
  );
}
