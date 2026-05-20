import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../App.jsx';
import StatusBar from '../components/StatusBar.jsx';

export default function Login() {
  const nav = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { token, user } = await api.auth.login(form);
      login(token, user);
      nav(user.role === 'provider' ? '/provider' : '/swipe', { replace: true });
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
        <div style={{ fontSize: 28, fontWeight: 900, color: '#1a1a2e', marginBottom: 6 }}>Welkom terug! 👋</div>
        <div style={{ fontSize: 14, color: '#888' }}>Log in om je matches te zien</div>
      </div>

      <div className="scroll-content" style={{ padding: '24px 24px' }}>
        <form onSubmit={handleSubmit}>
          {error && (
            <div style={{ background: '#FFF0F0', color: '#FF6B6B', padding: '12px 16px', borderRadius: 12, marginBottom: 16, fontSize: 14, fontWeight: 600 }}>
              {error}
            </div>
          )}
          <div className="input-group">
            <label>E-mailadres</label>
            <input
              type="email"
              placeholder="jouw@email.nl"
              value={form.email}
              onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
              required
            />
          </div>
          <div className="input-group">
            <label>Wachtwoord</label>
            <input
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
              required
            />
          </div>
          <span style={{ display: 'block', textAlign: 'right', fontSize: 13, color: '#FF6B6B', fontWeight: 600, cursor: 'pointer', marginTop: -8, marginBottom: 20 }}>
            Wachtwoord vergeten?
          </span>

          <button className="btn-primary" type="submit" disabled={loading}>
            {loading ? 'Bezig...' : 'Inloggen'}
          </button>
        </form>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '24px 0' }}>
          <div style={{ flex: 1, height: 1, background: '#eee' }} />
          <span style={{ fontSize: 12, color: '#bbb' }}>of</span>
          <div style={{ flex: 1, height: 1, background: '#eee' }} />
        </div>

        <button style={{ width: '100%', padding: 14, border: '2px solid #eee', borderRadius: 14, background: '#fff', fontSize: 15, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
          <svg width="20" height="20" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
          Doorgaan met Google
        </button>

        <div style={{ textAlign: 'center', marginTop: 24, fontSize: 14, color: '#888' }}>
          Nog geen account?{' '}
          <span style={{ color: '#FF6B6B', fontWeight: 700, cursor: 'pointer' }} onClick={() => nav('/register')}>
            Registreer gratis
          </span>
        </div>
      </div>
    </div>
  );
}
