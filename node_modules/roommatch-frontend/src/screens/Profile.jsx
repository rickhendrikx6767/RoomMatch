import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../App.jsx';
import StatusBar from '../components/StatusBar.jsx';
import NavBar from '../components/NavBar.jsx';

export default function Profile() {
  const nav = useNavigate();
  const { user, updateUser, logout } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    age: user?.age || '',
    bio: user?.bio || '',
    gender: user?.gender || '',
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  async function save() {
    setSaving(true);
    try {
      const updated = await api.profiles.update(form);
      updateUser(updated);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {}
    setSaving(false);
  }

  const photo = user?.photos?.[0];
  const genders = [['female', 'Vrouwelijk'], ['male', 'Mannelijk'], ['other', 'Anders']];

  return (
    <div className="screen" style={{ background: '#f8f9ff' }}>
      <StatusBar />

      <div style={{ padding: '12px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ fontSize: 20, fontWeight: 900, color: '#1a1a2e' }}>Profiel</div>
        <button onClick={() => nav('/account')} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 22 }}>⚙️</button>
      </div>

      <div className="scroll-content" style={{ padding: '0 20px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 28 }}>
          <div style={{ width: 100, height: 100, borderRadius: 50, overflow: 'hidden', background: 'linear-gradient(135deg, #FF6B6B, #FF8E53)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12, border: '4px solid #fff', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
            {photo ? <img src={photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={e => { e.target.style.display = 'none'; }} /> : <span style={{ fontSize: 40, color: '#fff' }}>👤</span>}
          </div>
          <label style={{ background: '#f0eeff', color: '#7B61FF', borderRadius: 12, padding: '8px 16px', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
            📷 Foto wijzigen
            <input type="file" accept="image/*" style={{ display: 'none' }} onChange={async e => {
              const file = e.target.files?.[0];
              if (!file) return;
              const reader = new FileReader();
              reader.onload = async ev => {
                try {
                  const updated = await api.profiles.update({ photos: [ev.target.result] });
                  updateUser(updated);
                } catch {}
              };
              reader.readAsDataURL(file);
            }} />
          </label>
          <div style={{ marginTop: 8, fontWeight: 700, fontSize: 17, color: '#1a1a2e' }}>{user?.name}</div>
          <div style={{ fontSize: 13, color: '#888' }}>{user?.role === 'seeker' ? '🔍 Zoeker' : '🏠 Aanbieder'} · {user?.email}</div>
        </div>

        <div style={{ background: '#fff', borderRadius: 20, padding: 20, marginBottom: 16, boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
          <div style={{ fontWeight: 800, fontSize: 15, marginBottom: 16 }}>Persoonlijke gegevens</div>

          <div className="input-group">
            <label>Naam</label>
            <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
          </div>
          <div className="input-group">
            <label>Leeftijd</label>
            <input type="number" min="16" max="40" value={form.age} onChange={e => setForm(p => ({ ...p, age: e.target.value }))} />
          </div>
          <div className="input-group">
            <label>Bio</label>
            <textarea
              value={form.bio}
              onChange={e => setForm(p => ({ ...p, bio: e.target.value }))}
              placeholder="Vertel iets over jezelf..."
              rows={3}
              style={{ resize: 'none' }}
            />
          </div>

          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#666', marginBottom: 8 }}>Geslacht</div>
            <div style={{ display: 'flex', gap: 8 }}>
              {genders.map(([val, label]) => (
                <button
                  key={val}
                  onClick={() => setForm(p => ({ ...p, gender: val }))}
                  style={{ flex: 1, padding: '10px 0', borderRadius: 12, border: `2px solid ${form.gender === val ? '#7B61FF' : '#eee'}`, background: form.gender === val ? '#7B61FF' : '#fff', color: form.gender === val ? '#fff' : '#888', fontWeight: 700, fontSize: 12, cursor: 'pointer' }}
                >{label}</button>
              ))}
            </div>
          </div>

          <button className="btn-primary" onClick={save} disabled={saving}>
            {saved ? '✓ Opgeslagen!' : saving ? 'Opslaan...' : 'Opslaan'}
          </button>
        </div>

        <div style={{ background: '#fff', borderRadius: 20, padding: 20, marginBottom: 16, boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
          <div style={{ fontWeight: 800, fontSize: 15, marginBottom: 16 }}>Mijn Voorkeuren</div>
          <button
            className="btn-secondary"
            onClick={() => nav('/onboarding')}
          >
            ✏️ Voorkeuren bewerken
          </button>
        </div>

        <button
          onClick={() => { logout(); nav('/welcome', { replace: true }); }}
          style={{ width: '100%', padding: 16, background: '#FFF0F0', color: '#FF6B6B', border: '2px solid #FF6B6B20', borderRadius: 16, fontWeight: 700, fontSize: 15, cursor: 'pointer', marginBottom: 20 }}
        >
          🚪 Uitloggen
        </button>
      </div>

      <NavBar />
    </div>
  );
}
