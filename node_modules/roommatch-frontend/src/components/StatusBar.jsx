import React from 'react';

export default function StatusBar({ light = false }) {
  const now = new Date();
  const time = now.toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' });

  return (
    <div className={`status-bar${light ? ' light' : ''}`}>
      <span>{time}</span>
      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
        <svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor">
          <rect x="0" y="4" width="3" height="8" rx="1"/>
          <rect x="4.5" y="2.5" width="3" height="9.5" rx="1"/>
          <rect x="9" y="1" width="3" height="11" rx="1"/>
          <rect x="13.5" y="0" width="2.5" height="12" rx="1" opacity="0.3"/>
        </svg>
        <svg width="15" height="12" viewBox="0 0 15 12" fill="currentColor">
          <path d="M7.5 2.5C5.5 2.5 3.7 3.3 2.4 4.6L1 3.2C2.7 1.5 5 0.5 7.5 0.5s4.8 1 6.5 2.7l-1.4 1.4C11.3 3.3 9.5 2.5 7.5 2.5z" opacity="0.4"/>
          <path d="M7.5 5.5c-1.3 0-2.5.5-3.4 1.4L2.7 5.5C4 4.2 5.7 3.5 7.5 3.5s3.5.7 4.8 2L10.9 6.9C10 6 8.8 5.5 7.5 5.5z"/>
          <circle cx="7.5" cy="10" r="1.5"/>
        </svg>
        <svg width="25" height="12" viewBox="0 0 25 12" fill="currentColor">
          <rect x="0.5" y="0.5" width="21" height="11" rx="3.5" stroke="currentColor" strokeOpacity="0.35" fill="none"/>
          <rect x="2" y="2" width="17" height="8" rx="2" fill="currentColor"/>
          <path d="M23 4v4a2 2 0 000-4z" opacity="0.4"/>
        </svg>
      </div>
    </div>
  );
}
