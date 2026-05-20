import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../App.jsx';
import StatusBar from '../components/StatusBar.jsx';

const STEPS = [
  { key: 'cleanliness', icon: '✨', label: 'Netheid', desc: 'Hoe schoon houd jij gedeelde ruimtes?', left: 'Beetje rommelig', right: 'Spic en span' },
  { key: 'sleep', icon: '🌙', label: 'Slaapritme', desc: 'Ben je een vroege vogel of een nachtbraker?', left: 'Nachtbraker', right: 'Vroege vogel' },
  { key: 'social', icon: '💬', label: 'Sociaal niveau', desc: 'Hoe sociaal ben je thuis?', left: 'Huismus', right: 'Sociale vlinder' },
  { key: 'guests', icon: '🚪', label: 'Bezoek', desc: 'Hoe vaak heb je bezoek over?', left: 'Bijna nooit', right: 'Elke dag' },
  { key: 'study', icon: '📚', label: 'Studiesfeer', desc: 'Hoe rustig moet het thuis zijn?', left: 'Gezellige sfeer', right: 'Stille studie' },
];

const NEIGHBOURHOODS = ['Centrum', 'Noord', 'West', 'Reeshof', 'Broekhoven', 'Quirijnstok', 'Berkel-Enschot'];

export default function Onboarding() {
  const nav = useNavigate();
  const { user, updateUser } = useAuth();
  const [step, setStep] = useState(0);
  const [prefs, setPrefs] = useState({ cleanliness: 50, sleep: 50, social: 50, guests: 50, study: 50 });
  const [budget, setBudget] = useState({ min: 300, max: 600 });
  const [moveIn, setMoveIn] = useState('');
  const [hoods, setHoods] = useState([]);
  const [genderPref, setGenderPref] = useState('no_preference');
  const [saving, setSaving] = useState(false);

  const totalSteps = STEPS.length + 2; // prefs + budget/details

  function toggleHood(h) {
    setHoods(prev => prev.includes(h) ? prev.filter(x => x !== h) : [...prev, h]);
  }

  async function finish() {
    setSaving(true);
    try {
      const updated = await api.profiles.update({
        preferences: prefs,
        budget_min: budget.min,
        budget_max: budget.max,
        move_in_date: moveIn,
        neighbourhoods: hoods,
        gender_pref: genderPref,
      });
      updateUser(updated);
      nav(user?.role === 'provider' ? '/provider' : '/swipe', { replace: true });
    } catch {
      nav(user?.role === 'provider' ? '/provider' : '/swipe', { replace: true });
    } finally {
      setSaving(false);
    }
  }

  const progress = ((step + 1) / totalSteps) * 100;

  if (step < STEPS.length) {
    const s = STEPS[step];
    return (
      <div className="screen">
        <StatusBar />
        <div style={{ padding: '16px 24px 0' }}>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: 11, color: '#bbb' }}>
            <span>Stap {step + 1} van {totalSteps}</span>
            <button onClick={() => nav(user?.role === 'provider' ? '/provider' : '/swipe')} style={{ background: 'none', border: 'none', color: '#bbb', fontSize: 11, cursor: 'pointer' }}>Overslaan</button>
          </div>
        </div>

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '0 32px' }}>
          <div style={{ fontSize: 72, marginBottom: 24 }}>{s.icon}</div>
          <div style={{ fontSize: 24, fontWeight: 900, color: '#1a1a2e', textAlign: 'center', marginBottom: 8 }}>{s.label}</div>
          <div style={{ fontSize: 15, color: '#888', textAlign: 'center', marginBottom: 48 }}>{s.desc}</div>

          <div style={{ width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, fontSize: 12, color: '#aaa', fontWeight: 600 }}>
              <span>{s.left}</span><span>{s.right}</span>
            </div>
            <input
              type="range" min="0" max="100"
              value={prefs[s.key]}
              onChange={e => setPrefs(p => ({ ...p, [s.key]: Number(e.target.value) }))}
              style={{ width: '100%' }}
            />
            <div style={{ textAlign: 'center', marginTop: 16 }}>
              <span style={{ background: 'linear-gradient(135deg, #FF6B6B, #FF8E53)', color: '#fff', borderRadius: 20, padding: '6px 20px', fontSize: 18, fontWeight: 800 }}>
                {prefs[s.key]}
              </span>
            </div>
          </div>
        </div>

        <div style={{ padding: '0 24px 32px', display: 'flex', gap: 12 }}>
          {step > 0 && (
            <button className="btn-secondary" onClick={() => setStep(s => s - 1)} style={{ flex: 1 }}>
              Terug
            </button>
          )}
          <button className="btn-primary" onClick={() => setStep(s => s + 1)} style={{ flex: 2 }}>
            Volgende →
          </button>
        </div>
      </div>
    );
  }

  if (step === STEPS.length) {
    return (
      <div className="screen">
        <StatusBar />
        <div style={{ padding: '16px 24px 0' }}>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: 11, color: '#bbb' }}>
            <span>Stap {step + 1} van {totalSteps}</span>
          </div>
        </div>

        <div className="scroll-content" style={{ padding: '24px' }}>
          <div style={{ fontSize: 22, fontWeight: 900, color: '#1a1a2e', marginBottom: 4 }}>Budget & Locatie 💰</div>
          <div style={{ fontSize: 14, color: '#888', marginBottom: 24 }}>Vertel ons wat je zoekt</div>

          <div className="input-group">
            <label>Budget minimum (€/mnd)</label>
            <input type="number" min="200" max="1500" value={budget.min}
              onChange={e => setBudget(p => ({ ...p, min: Number(e.target.value) }))} />
          </div>
          <div className="input-group">
            <label>Budget maximum (€/mnd)</label>
            <input type="number" min="200" max="1500" value={budget.max}
              onChange={e => setBudget(p => ({ ...p, max: Number(e.target.value) }))} />
          </div>
          <div className="input-group">
            <label>Beschikbaar per</label>
            <input type="date" value={moveIn} onChange={e => setMoveIn(e.target.value)} />
          </div>

          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#666', marginBottom: 10 }}>Buurt voorkeur (meerdere mogelijk)</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {NEIGHBOURHOODS.map(h => (
                <button
                  key={h}
                  onClick={() => toggleHood(h)}
                  style={{
                    padding: '8px 14px', borderRadius: 20, border: `2px solid ${hoods.includes(h) ? '#7B61FF' : '#eee'}`,
                    background: hoods.includes(h) ? '#7B61FF' : '#fff', color: hoods.includes(h) ? '#fff' : '#666',
                    fontSize: 13, fontWeight: 600, cursor: 'pointer'
                  }}
                >{h}</button>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#666', marginBottom: 10 }}>Gendervoorkeur huisgenoten</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {[['no_preference', 'Geen voorkeur'], ['female', 'Vrouwelijk'], ['male', 'Mannelijk'], ['other', 'Anders']].map(([val, label]) => (
                <button
                  key={val}
                  onClick={() => setGenderPref(val)}
                  style={{
                    padding: '8px 14px', borderRadius: 20, border: `2px solid ${genderPref === val ? '#7B61FF' : '#eee'}`,
                    background: genderPref === val ? '#7B61FF' : '#fff', color: genderPref === val ? '#fff' : '#666',
                    fontSize: 13, fontWeight: 600, cursor: 'pointer'
                  }}
                >{label}</button>
              ))}
            </div>
          </div>
        </div>

        <div style={{ padding: '0 24px 32px', display: 'flex', gap: 12 }}>
          <button className="btn-secondary" onClick={() => setStep(s => s - 1)} style={{ flex: 1 }}>Terug</button>
          <button className="btn-primary" onClick={() => setStep(s => s + 1)} style={{ flex: 2 }}>Volgende →</button>
        </div>
      </div>
    );
  }

  return (
    <div className="screen">
      <StatusBar />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 32px', textAlign: 'center' }}>
        <div style={{ fontSize: 72, marginBottom: 24 }}>🎉</div>
        <div style={{ fontSize: 28, fontWeight: 900, color: '#1a1a2e', marginBottom: 12 }}>Klaar!</div>
        <div style={{ fontSize: 15, color: '#888', marginBottom: 48, lineHeight: 1.6 }}>
          Je profiel is aangemaakt. We gaan nu de beste kamers voor jou zoeken op basis van jouw voorkeuren.
        </div>
        <button className="btn-primary" onClick={finish} disabled={saving} style={{ maxWidth: 280 }}>
          {saving ? 'Opslaan...' : 'Ontdek kamers 🏠'}
        </button>
      </div>
    </div>
  );
}
