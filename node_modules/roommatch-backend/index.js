require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { init } = require('./db');

const app = express();
const PORT = process.env.PORT || 3001;

const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(cors({
  origin: (origin, cb) => {
    // Allow requests with no origin (mobile apps, Postman) and allowed origins
    if (!origin || allowedOrigins.some(o => origin.startsWith(o))) return cb(null, true);
    // Also allow any vercel.app subdomain
    if (origin.endsWith('.vercel.app')) return cb(null, true);
    cb(new Error('Not allowed by CORS'));
  },
  credentials: true,
}));

app.use(express.json({ limit: '10mb' }));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/rooms', require('./routes/rooms'));
app.use('/api/profiles', require('./routes/profiles'));
app.use('/api/matches', require('./routes/matches'));
app.use('/api/messages', require('./routes/messages'));
app.use('/api/scraper', require('./routes/scraper'));
app.use('/api/ai', require('./routes/ai'));

app.get('/api/health', (req, res) => res.json({ ok: true, ts: new Date().toISOString() }));

// Init DB then start server
init()
  .then(() => {
    app.listen(PORT, () => console.log(`RoomMatch backend on http://localhost:${PORT}`));
  })
  .catch(err => {
    console.error('DB init failed:', err.message);
    process.exit(1);
  });
