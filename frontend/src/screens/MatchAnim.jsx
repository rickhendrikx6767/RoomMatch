import React, { useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../App.jsx';

const COLORS = ['#FF6B6B', '#FF8E53', '#7B61FF', '#4CAF50', '#FFD700', '#FF69B4', '#00CED1'];

function Confetti() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = 390;
    canvas.height = 844;

    const particles = Array.from({ length: 45 }, () => ({
      x: Math.random() * 390,
      y: -20,
      vx: (Math.random() - 0.5) * 3,
      vy: Math.random() * 3 + 2,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      size: Math.random() * 8 + 4,
      rotation: Math.random() * 360,
      vr: (Math.random() - 0.5) * 10,
    }));

    let running = true;
    function draw() {
      if (!running) return;
      ctx.clearRect(0, 0, 390, 844);
      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.vr;
        if (p.y > 860) { p.y = -20; p.x = Math.random() * 390; }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        ctx.restore();
      });
      requestAnimationFrame(draw);
    }
    draw();
    return () => { running = false; };
  }, []);

  return <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 1 }} />;
}

export default function MatchAnim() {
  const { matchId } = useParams();
  const nav = useNavigate();
  const loc = useLocation();
  const { user } = useAuth();
  const room = loc.state?.room;

  const userPhoto = user?.photos?.[0] || null;
  const roomPhoto = room?.photos?.[0] || null;

  return (
    <div className="screen" style={{ background: 'linear-gradient(160deg, #1a1a2e, #16213e, #0f3460)', position: 'relative' }}>
      <Confetti />

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 32px', position: 'relative', zIndex: 2 }}>
        <div style={{ fontSize: 48, marginBottom: 8, animation: 'fadeInUp 0.6s ease' }}>💘</div>
        <div style={{ fontSize: 36, fontWeight: 900, color: '#fff', textAlign: 'center', marginBottom: 8, animation: 'fadeInUp 0.6s ease 0.1s both' }}>
          Het's een match!
        </div>
        <div style={{ fontSize: 15, color: 'rgba(255,255,255,0.7)', textAlign: 'center', marginBottom: 48, animation: 'fadeInUp 0.6s ease 0.2s both' }}>
          Jij en {room?.title || 'de kamer'} vinden elkaar leuk!
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 48, animation: 'fadeInUp 0.6s ease 0.3s both' }}>
          <div style={{ position: 'relative' }}>
            <div style={{ position: 'absolute', inset: -6, borderRadius: '50%', border: '3px solid #FF6B6B', animation: 'pulse-ring 1.5s ease-out infinite' }} />
            <div style={{ width: 90, height: 90, borderRadius: 45, overflow: 'hidden', border: '4px solid #FF6B6B', background: '#f0eeff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36 }}>
              {userPhoto ? <img src={userPhoto} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : '👤'}
            </div>
          </div>

          <div style={{ fontSize: 28 }}>💜</div>

          <div style={{ position: 'relative' }}>
            <div style={{ position: 'absolute', inset: -6, borderRadius: '50%', border: '3px solid #7B61FF', animation: 'pulse-ring 1.5s ease-out 0.5s infinite' }} />
            <div style={{ width: 90, height: 90, borderRadius: 45, overflow: 'hidden', border: '4px solid #7B61FF', background: '#f0eeff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36 }}>
              {roomPhoto ? <img src={roomPhoto} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : '🏠'}
            </div>
          </div>
        </div>

        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 14, animation: 'fadeInUp 0.6s ease 0.4s both' }}>
          <button
            className="btn-primary"
            onClick={() => nav(`/chat/${matchId}`)}
          >
            💬 Stuur een berichtje
          </button>
          <button
            className="btn-ghost"
            onClick={() => nav('/swipe')}
          >
            Doorgaan met swipen
          </button>
        </div>
      </div>
    </div>
  );
}
