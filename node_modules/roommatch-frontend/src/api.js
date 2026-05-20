// In production VITE_API_URL points to the Railway backend, e.g.:
// https://roommatch-backend.railway.app/api
// In local dev the Vite proxy forwards /api → localhost:3001
const BASE = import.meta.env.VITE_API_URL || '/api';

function getToken() {
  return localStorage.getItem('rm_token');
}

function headers() {
  const token = getToken();
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function request(method, path, body) {
  try {
    const res = await fetch(`${BASE}${path}`, {
      method,
      headers: headers(),
      body: body != null ? JSON.stringify(body) : undefined,
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    return data;
  } catch (err) {
    throw err;
  }
}

export const api = {
  get: (path) => request('GET', path),
  post: (path, body) => request('POST', path, body),
  put: (path, body) => request('PUT', path, body),
  delete: (path) => request('DELETE', path),

  auth: {
    register: (data) => request('POST', '/auth/register', data),
    login: (data) => request('POST', '/auth/login', data),
    me: () => request('GET', '/auth/me'),
  },
  rooms: {
    list: (params = {}) => {
      const q = new URLSearchParams(params).toString();
      return request('GET', `/rooms${q ? '?' + q : ''}`);
    },
    get: (id) => request('GET', `/rooms/${id}`),
    create: (data) => request('POST', '/rooms', data),
    update: (id, data) => request('PUT', `/rooms/${id}`, data),
  },
  profiles: {
    list: () => request('GET', '/profiles'),
    me: () => request('GET', '/profiles/me'),
    update: (data) => request('PUT', '/profiles/me', data),
    get: (id) => request('GET', `/profiles/${id}`),
  },
  swipes: {
    swipe: (data) => request('POST', '/matches/swipe', data),
  },
  matches: {
    list: () => request('GET', '/matches'),
    likedMe: () => request('GET', '/matches/liked-me'),
  },
  messages: {
    list: () => request('GET', '/messages'),
    thread: (matchId) => request('GET', `/messages/${matchId}`),
    send: (matchId, text) => request('POST', `/messages/${matchId}`, { text }),
  },
  ai: {
    matchScore: (seekerId, roomId) => request('POST', '/ai/match-score', { seekerId, roomId }),
    budget: () => request('GET', '/ai/budget'),
  },
  scraper: {
    fetch: () => request('GET', '/scraper/fetch-listings'),
  },
};
