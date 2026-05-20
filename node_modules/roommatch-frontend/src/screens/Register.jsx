import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../App.jsx';
import StatusBar from '../components/StatusBar.jsx';

export default function Register() {
  const nav = useNavigate();
  const loc = useLocation();
  const { login } = useAuth();

  const preselectedRole = loc.state?.role || 'seeker';
  const [role, setRole] = useState(preselectedRole);
  const [form, setForm] = useState({ name: '', age: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { token, user } = await api.auth.register({ ...form, age: Number(form.age), role });
      login(token, user);
      nav('/onboarding', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="screen">
      <StatusBar />
      <div style={{ padding: '12px 24px 0' }}>
        <button onClick={() => nav(-1)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 24, padding: 0, color: '#1a1a2e' }}>←</button>
      </div>

      <div style={{ padding: '20px 24px 0' }}>
        <div style={{ fontSize: 28, fontWeight: 900, color: '#1a1a2e', marginBottom: 6 }}>Account aanmaken</div>
        <div style={{ fontSize: 14, color: '#888', marginBottom: 20 }}>Vind jouw perfecte match in Tilburg</div>

        <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
          {['seeker', 'provider'].map(r => (
            <button
              key={r}
              onClick={() => setRole(r)}
              style={{
                flex: 1, padding: '12px 8px', borderRadius: 14, border: `2px solid ${role === r ? '#7B61FF' : '#eee'}`,
                background: role === r ? '#7B61FF15' : '#fff', fontWeight: 700, fontSize: 13,
                color: role === r ? '#7B61FF' : '#888', cursor: 'pointer'
              }}
            >
              {r === 'seeker' ? '🔍 Zoeker' : '🏠 Aanbieder'}
            </button>
          ))}
        </div>
      </div>

      <div className="scroll-content" style={{ padding: '0 24px 24px' }}>
        <form onSubmit={handleSubmit}>
          {error && (
            <div style={{ background: '#FFF0F0', color: '#FF6B6B', padding: '12px 16px', borderRadius: 12, marginBottom: 16, fontSize: 14, fontWeight: 600 }}>
              {error}
            </div>
          )}

          <div className="input-group">
            <label>Volledige naam</label>
            <input type="text" placeholder="Jan de Vries" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required />
          </div>
          <div className="input-group">
            <label>Leeftijd</label>
            <input type="number" placeholder="21" min="16" max="40" value={form.age} onChange={e => setForm(p => ({ ...p, age: e.target.value }))} required />
          </div>
          <div className="input-group">
            <label>E-mailadres</label>
            <input type="email" placeholder="jouw@email.nl" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} required />
          </div>
          <div className="input-group">
            <label>Wachtwoord</label>
            <input type="password" placeholder="Min. 8 tekens" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} minLength={6} required />
          </div>

          <button className="btn-primary" type="submit" disabled={loading} style={{ marginTop: 8 }}>
            {loading ? 'Account aanmaken...' : 'Registreren'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: 20, fontSize: 13, color: '#888' }}>
          Al een account?{' '}
          <span style={{ color: '#FF6B6B', fontWeight: 700, cursor: 'pointer' }} onClick={() => nav('/login')}>Inloggen</span>
        </div>

        <div style={{ textAlign: 'center', marginTop: 16, fontSize: 11, color: '#bbb', lineHeight: 1.5 }}>
          Door te registreren ga je akkoord met onze Gebruiksvoorwaarden en Privacybeleid
        </div>
      </div>
    </div>
  );
}
