import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../App.jsx';
import StatusBar from '../components/StatusBar.jsx';

export default function Chat() {
  const { matchId } = useParams();
  const nav = useNavigate();
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [convInfo, setConvInfo] = useState(null);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    loadThread();
    loadConvInfo();
    const iv = setInterval(loadThread, 5000);
    return () => clearInterval(iv);
  }, [matchId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  async function loadThread() {
    try {
      const data = await api.messages.thread(matchId);
      setMessages(data);
    } catch {}
  }

  async function loadConvInfo() {
    try {
      const convs = await api.messages.list();
      const c = convs.find(x => String(x.match_id) === String(matchId));
      setConvInfo(c);
    } catch {}
  }

  async function sendMessage(e) {
    e.preventDefault();
    if (!input.trim() || sending) return;
    setSending(true);
    const text = input.trim();
    setInput('');
    try {
      const msg = await api.messages.send(matchId, text);
      setMessages(prev => [...prev, msg]);
    } catch {
      setInput(text);
    } finally {
      setSending(false);
    }
  }

  const isSeeker = user?.role === 'seeker';
  const otherName = isSeeker ? convInfo?.room_title : convInfo?.seeker_name;
  const otherPhoto = isSeeker ? convInfo?.room_photos?.[0] : convInfo?.seeker_photos?.[0];

  function formatTime(ts) {
    if (!ts) return '';
    return new Date(ts).toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' });
  }

  return (
    <div className="screen">
      <StatusBar />

      <div style={{ padding: '8px 16px 12px', display: 'flex', alignItems: 'center', gap: 12, borderBottom: '1px solid #f0f0f0', flexShrink: 0 }}>
        <button onClick={() => nav('/messages')} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 22, color: '#1a1a2e', padding: 0, flexShrink: 0 }}>←</button>

        <div style={{ width: 40, height: 40, borderRadius: 14, overflow: 'hidden', flexShrink: 0 }}>
          {otherPhoto ? (
            <img src={otherPhoto} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={e => { e.target.src = 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=100'; }} />
          ) : (
            <div style={{ width: '100%', height: '100%', background: '#f0eeff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {isSeeker ? '🏠' : '👤'}
            </div>
          )}
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 800, fontSize: 15, color: '#1a1a2e', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{otherName || 'Chat'}</div>
          <div style={{ fontSize: 12, color: '#4CAF50', fontWeight: 600 }}>● Online</div>
        </div>

        {isSeeker && convInfo?.room_id && (
          <button
            onClick={() => nav(`/room/${convInfo.room_id}`)}
            style={{ background: '#f0eeff', color: '#7B61FF', border: 'none', borderRadius: 12, padding: '6px 12px', fontSize: 12, fontWeight: 700, cursor: 'pointer', flexShrink: 0 }}
          >
            Bekijk woning
          </button>
        )}
      </div>

      <div className="scroll-content" style={{ padding: '16px 16px 8px' }}>
        {messages.length === 0 && (
          <div style={{ textAlign: 'center', padding: '40px 0', color: '#888' }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>👋</div>
            <div style={{ fontSize: 14 }}>Stuur het eerste bericht!</div>
          </div>
        )}

        {messages.map((msg, i) => {
          const isMine = msg.sender_id === user?.id;
          const showDate = i === 0 || new Date(msg.created_at).toDateString() !== new Date(messages[i-1]?.created_at).toDateString();

          return (
            <div key={msg.id}>
              {showDate && (
                <div style={{ textAlign: 'center', fontSize: 11, color: '#bbb', fontWeight: 600, margin: '12px 0', padding: '4px 12px', background: '#f5f5f5', borderRadius: 12, display: 'inline-block', position: 'relative', left: '50%', transform: 'translateX(-50%)' }}>
                  {new Date(msg.created_at).toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' })}
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: isMine ? 'flex-end' : 'flex-start', marginBottom: 8 }}>
                <div style={{
                  maxWidth: '72%',
                  background: isMine ? 'linear-gradient(135deg, #7B61FF, #9B81FF)' : '#f0f0f5',
                  color: isMine ? '#fff' : '#1a1a2e',
                  borderRadius: isMine ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                  padding: '10px 14px',
                  boxShadow: isMine ? '0 2px 10px rgba(123,97,255,0.3)' : '0 1px 4px rgba(0,0,0,0.06)',
                }}>
                  <div style={{ fontSize: 14, lineHeight: 1.5 }}>{msg.text}</div>
                  <div style={{ fontSize: 10, opacity: 0.7, marginTop: 4, textAlign: isMine ? 'right' : 'left' }}>
                    {formatTime(msg.created_at)}{isMine && msg.read ? ' ✓✓' : ''}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={sendMessage} style={{ padding: '12px 16px 20px', display: 'flex', gap: 10, alignItems: 'center', borderTop: '1px solid #f0f0f0', flexShrink: 0 }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Typ een bericht..."
          style={{ flex: 1, padding: '12px 16px', borderRadius: 24, border: '2px solid #eee', fontSize: 15, outline: 'none', fontFamily: 'inherit', background: '#fafafa' }}
          onFocus={e => { e.target.style.borderColor = '#7B61FF'; }}
          onBlur={e => { e.target.style.borderColor = '#eee'; }}
        />
        <button
          type="submit"
          disabled={!input.trim() || sending}
          style={{ width: 46, height: 46, borderRadius: 23, background: input.trim() ? 'linear-gradient(135deg, #7B61FF, #9B81FF)' : '#eee', border: 'none', cursor: input.trim() ? 'pointer' : 'default', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0, transition: 'background 0.2s' }}
        >→</button>
      </form>
    </div>
  );
}
