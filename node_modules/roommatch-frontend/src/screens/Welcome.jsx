import React from 'react';
import { useNavigate } from 'react-router-dom';
import StatusBar from '../components/StatusBar.jsx';

export default function Welcome() {
  const nav = useNavigate();

  return (
    <div className="screen" style={{ background: 'linear-gradient(160deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)' }}>
      <StatusBar light />

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 32px' }}>
        <div style={{ fontSize: 36, fontWeight: 900, color: '#fff', letterSpacing: -1, marginBottom: 8 }}>
          Room<span style={{ color: '#FF6B6B' }}>Match</span>
        </div>
        <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.6)', marginBottom: 32 }}>
          Vind jouw perfecte kamer in Tilburg
        </div>

        <div style={{
          width: 240, height: 240, borderRadius: 40, overflow: 'hidden', marginBottom: 40,
          boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
          background: 'linear-gradient(135deg, #FF6B6B20, #7B61FF20)'
        }}>
          <img
            src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=480"
            alt="Room"
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            onError={e => { e.target.style.display = 'none'; }}
          />
        </div>

        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 14 }}>
          <button
            className="btn-primary"
            onClick={() => nav('/register', { state: { role: 'seeker' } })}
          >
            🔍 Ik zoek een kamer
          </button>
          <button
            className="btn-ghost"
            onClick={() => nav('/register', { state: { role: 'provider' } })}
          >
            🏠 Ik heb een kamer te bieden
          </button>
          <button
            onClick={() => nav('/login')}
            style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.6)', fontSize: 14, cursor: 'pointer', marginTop: 8, fontWeight: 600 }}
          >
            Al een account? Inloggen →
          </button>
        </div>
      </div>
    </div>
  );
}
