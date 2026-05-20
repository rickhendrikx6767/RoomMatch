import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../App.jsx';

export default function NavBar({ unreadCount = 0 }) {
  const nav = useNavigate();
  const loc = useLocation();
  const { user } = useAuth();

  const isSwipe = loc.pathname === '/swipe' || loc.pathname === '/provider';
  const isMessages = loc.pathname.startsWith('/messages') || loc.pathname.startsWith('/chat');
  const isProfile = loc.pathname === '/profile' || loc.pathname === '/account';

  const home = user?.role === 'provider' ? '/provider' : '/swipe';

  return (
    <div className="nav-bar">
      <button onClick={() => nav(home)} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, background: 'none', border: 'none', cursor: 'pointer' }}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill={isSwipe ? '#7B61FF' : '#ccc'}>
          <path d="M10.5 3.75a6.75 6.75 0 100 13.5 6.75 6.75 0 000-13.5zM2.25 10.5a8.25 8.25 0 1114.59 5.28l4.69 4.69a.75.75 0 11-1.06 1.06l-4.69-4.69A8.25 8.25 0 012.25 10.5z"/>
        </svg>
        <span style={{ fontSize: 10, fontWeight: 600, color: isSwipe ? '#7B61FF' : '#ccc' }}>Ontdekken</span>
      </button>

      <button onClick={() => nav('/messages')} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, background: 'none', border: 'none', cursor: 'pointer', position: 'relative' }}>
        <div style={{ position: 'relative' }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill={isMessages ? '#7B61FF' : '#ccc'}>
            <path d="M4.913 2.658c2.075-.27 4.19-.408 6.337-.408 2.147 0 4.262.139 6.337.408 1.922.25 3.291 1.861 3.405 3.727a4.403 4.403 0 00-1.032-.211 50.89 50.89 0 00-8.42 0c-2.358.196-4.04 2.19-4.04 4.434v4.286a4.47 4.47 0 002.433 3.984L7.28 21.53A.75.75 0 016 21v-4.03a48.527 48.527 0 01-1.087-.128C2.905 16.58 1.5 14.833 1.5 12.862V6.638c0-1.97 1.405-3.718 3.413-3.979z"/>
            <path d="M15.75 7.5c-1.376 0-2.739.057-4.086.169C10.124 7.797 9 9.103 9 10.609v4.285c0 1.507 1.128 2.814 2.67 2.94 1.243.102 2.5.157 3.768.165l2.782 2.781a.75.75 0 001.28-.53v-2.39l.33-.026c1.542-.125 2.67-1.433 2.67-2.94v-4.286c0-1.505-1.125-2.811-2.664-2.94A49.392 49.392 0 0015.75 7.5z"/>
          </svg>
          {unreadCount > 0 && (
            <span style={{ position: 'absolute', top: -4, right: -4, background: '#FF6B6B', color: '#fff', borderRadius: '50%', width: 16, height: 16, fontSize: 10, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </div>
        <span style={{ fontSize: 10, fontWeight: 600, color: isMessages ? '#7B61FF' : '#ccc' }}>Berichten</span>
      </button>

      <button onClick={() => nav('/profile')} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, background: 'none', border: 'none', cursor: 'pointer' }}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill={isProfile ? '#7B61FF' : '#ccc'}>
          <path fillRule="evenodd" d="M7.5 6a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM3.751 20.105a8.25 8.25 0 0116.498 0 .75.75 0 01-.437.695A18.683 18.683 0 0112 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 01-.437-.695z" clipRule="evenodd"/>
        </svg>
        <span style={{ fontSize: 10, fontWeight: 600, color: isProfile ? '#7B61FF' : '#ccc' }}>Profiel</span>
      </button>
    </div>
  );
}
