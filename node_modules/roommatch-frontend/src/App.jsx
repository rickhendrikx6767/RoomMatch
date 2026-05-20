import React, { useState, useEffect, createContext, useContext } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { api } from './api.js';

import Welcome from './screens/Welcome.jsx';
import Login from './screens/Login.jsx';
import Register from './screens/Register.jsx';
import Onboarding from './screens/Onboarding.jsx';
import Swipe from './screens/Swipe.jsx';
import RoomDetail from './screens/RoomDetail.jsx';
import Liked from './screens/Liked.jsx';
import Messages from './screens/Messages.jsx';
import Chat from './screens/Chat.jsx';
import Profile from './screens/Profile.jsx';
import Account from './screens/Account.jsx';
import MatchAnim from './screens/MatchAnim.jsx';
import ProviderDashboard from './screens/ProviderDashboard.jsx';

export const AuthContext = createContext(null);
export function useAuth() { return useContext(AuthContext); }

function PhoneFrame({ children }) {
  return (
    <div id="phone-frame">
      {children}
    </div>
  );
}

function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('rm_user')); } catch { return null; }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('rm_token');
    if (token) {
      api.auth.me()
        .then(u => { setUser(u); localStorage.setItem('rm_user', JSON.stringify(u)); })
        .catch(() => { localStorage.removeItem('rm_token'); localStorage.removeItem('rm_user'); setUser(null); })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  function login(token, userData) {
    localStorage.setItem('rm_token', token);
    localStorage.setItem('rm_user', JSON.stringify(userData));
    setUser(userData);
  }

  function logout() {
    localStorage.removeItem('rm_token');
    localStorage.removeItem('rm_user');
    setUser(null);
  }

  function updateUser(data) {
    const updated = { ...user, ...data };
    localStorage.setItem('rm_user', JSON.stringify(updated));
    setUser(updated);
  }

  if (loading) {
    return (
      <PhoneFrame>
        <div className="screen" style={{ background: 'linear-gradient(160deg, #1a1a2e, #0f3460)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ color: '#fff', fontSize: 28, fontWeight: 900 }}>Room<span style={{ color: '#FF6B6B' }}>Match</span></div>
        </div>
      </PhoneFrame>
    );
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

function RequireAuth({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/welcome" replace />;
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/welcome" element={<Welcome />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/onboarding" element={<RequireAuth><Onboarding /></RequireAuth>} />
      <Route path="/swipe" element={<RequireAuth><Swipe /></RequireAuth>} />
      <Route path="/room/:id" element={<RequireAuth><RoomDetail /></RequireAuth>} />
      <Route path="/liked" element={<RequireAuth><Liked /></RequireAuth>} />
      <Route path="/messages" element={<RequireAuth><Messages /></RequireAuth>} />
      <Route path="/chat/:matchId" element={<RequireAuth><Chat /></RequireAuth>} />
      <Route path="/profile" element={<RequireAuth><Profile /></RequireAuth>} />
      <Route path="/account" element={<RequireAuth><Account /></RequireAuth>} />
      <Route path="/match-anim/:matchId" element={<RequireAuth><MatchAnim /></RequireAuth>} />
      <Route path="/provider" element={<RequireAuth><ProviderDashboard /></RequireAuth>} />
      <Route path="*" element={<Navigate to="/welcome" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <PhoneFrame>
          <AppRoutes />
        </PhoneFrame>
      </AuthProvider>
    </BrowserRouter>
  );
}
