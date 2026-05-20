import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../App.jsx';
import StatusBar from '../components/StatusBar.jsx';
import NavBar from '../components/NavBar.jsx';

const PLANS = [
  {
    name: 'Premium',
    icon: '👑',
    price: '€9,99',
    color: '#FFD700',
    bg: '#FFFBEB',
    desc: 'Krijg extra voordelen en betere matches',
    features: ['Onbeperkt swipen', 'Zie wie jou leuk vindt', 'Prioriteit in zoekresultaten'],
  },
  {
    name: 'Gold',
    icon: '⭐',
    price: '€14,99',
    color: '#FF8E53',
    bg: '#FFF5EB',
    desc: 'Alle Premium voordelen + exclusieve functies',
    features: ['Alles van Premium', 'Super Likes (5x/dag)', 'Rewind laatste swipe', 'Passport — zoek wereldwijd'],
  },
  {
    name: 'Plus',
    icon: '⚡',
    price: '€4,99',
    color: '#7B61FF',
    bg: '#F0EBFF',
    desc: 'Boost je profiel en krijg voorrang',
    features: ['Maandelijkse profielboost', 'Meer swipes per dag', 'Zichtbaarheidsboost'],
  },
];

export default function Account() {
  const nav = useNavigate();
  const { user, logout } = useAuth();

  return (
    <div className="screen" style={{ background: '#f8f9ff' }}>
      <StatusBar />

      <div style={{ padding: '12px 20px', display: 'flex', alignItems: 'center' }}>
        <button onClick={() => nav(-1)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 22, marginRight: 12, color: '#1a1a2e' }}>←</button>
        <div style={{ fontSize: 20, fontWeight: 900, color: '#1a1a2e' }}>Account & Premium</div>
      </div>

      <div className="scroll-content" style={{ padding: '0 20px' }}>
        <div style={{ background: 'linear-gradient(135deg, #1a1a2e, #0f3460)', borderRadius: 20, padding: 20, marginBottom: 20, color: '#fff', display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ width: 56, height: 56, borderRadius: 28, background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>
            {user?.photos?.[0] ? <img src={user.photos[0]} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} /> : '👤'}
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 16 }}>{user?.name || 'Gebruiker'}</div>
            <div style={{ fontSize: 13, opacity: 0.7 }}>{user?.email}</div>
            <div style={{ fontSize: 12, marginTop: 4, background: 'rgba(255,255,255,0.15)', borderRadius: 8, padding: '2px 8px', display: 'inline-block' }}>
              Gratis plan
            </div>
          </div>
        </div>

        <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 16, color: '#1a1a2e' }}>🚀 Upgrade naar Premium</div>

        {PLANS.map(plan => (
          <div
            key={plan.name}
            style={{ background: plan.bg, borderRadius: 20, padding: 20, marginBottom: 14, border: `2px solid ${plan.color}30` }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 24 }}>{plan.icon}</span>
                <div>
                  <div style={{ fontWeight: 800, fontSize: 16, color: '#1a1a2e' }}>{plan.name}</div>
                  <div style={{ fontSize: 12, color: '#888' }}>{plan.desc}</div>
                </div>
              </div>
              <div style={{ fontWeight: 900, fontSize: 18, color: plan.color }}>{plan.price}<span style={{ fontSize: 11, fontWeight: 600, color: '#888' }}>/mnd</span></div>
            </div>
            <div style={{ marginBottom: 14 }}>
              {plan.features.map(f => (
                <div key={f} style={{ fontSize: 13, color: '#555', marginBottom: 4 }}>✓ {f}</div>
              ))}
            </div>
            <button
              style={{ width: '100%', padding: '12px 0', borderRadius: 14, border: 'none', background: plan.color, color: '#fff', fontWeight: 700, fontSize: 14, cursor: 'pointer', boxShadow: `0 4px 15px ${plan.color}40` }}
            >
              {plan.icon} {plan.name} kiezen
            </button>
          </div>
        ))}

        <div style={{ background: '#fff', borderRadius: 20, padding: 4, marginBottom: 20, boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
          {[
            ['👤', 'Profiel bewerken', () => nav('/profile')],
            ['🎚️', 'Voorkeuren', () => nav('/onboarding')],
            ['🔔', 'Instellingen', () => {}],
            ['❓', 'Help & Support', () => {}],
          ].map(([icon, label, action]) => (
            <button
              key={label}
              onClick={action}
              style={{ width: '100%', padding: '16px 20px', background: 'none', border: 'none', borderBottom: '1px solid #f5f5f5', textAlign: 'left', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 12, fontSize: 15, color: '#1a1a2e', fontWeight: 600 }}
            >
              <span style={{ fontSize: 20 }}>{icon}</span>
              <span style={{ flex: 1 }}>{label}</span>
              <span style={{ color: '#ccc' }}>›</span>
            </button>
          ))}
          <button
            onClick={() => { logout(); nav('/welcome', { replace: true }); }}
            style={{ width: '100%', padding: '16px 20px', background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 12, fontSize: 15, color: '#FF6B6B', fontWeight: 600 }}
          >
            <span style={{ fontSize: 20 }}>🚪</span>
            <span>Uitloggen</span>
          </button>
        </div>
      </div>

      <NavBar />
    </div>
  );
}
