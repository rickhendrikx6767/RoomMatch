# RoomMatch Tilburg 🏠💜

Tinder-style student housing matchmaker for Tilburg — hosted online for free.

## Free Hosting Stack

| Part | Service | URL after deploy |
|------|---------|-----------------|
| Frontend | Vercel | `https://roommatch.vercel.app` |
| Backend | Railway | `https://roommatch-backend.railway.app` |
| Database | Supabase (PostgreSQL) | managed |
| AI | Anthropic API | capped at $5 |

---

## Step-by-step Deployment

### 1. Supabase (Database) — free

1. Go to **supabase.com** → Create account → New project
2. Choose a name (e.g. `roommatch`) and a database password — **save the password**
3. Wait ~2 minutes for it to start
4. Go to **Settings → Database → Connection string → URI**
5. Copy the URI — it looks like:
   `postgresql://postgres:[YOUR-PASSWORD]@db.xxxx.supabase.co:5432/postgres`
6. Replace `[YOUR-PASSWORD]` with the password you saved

### 2. Railway (Backend) — free tier

1. Go to **railway.app** → Sign in with GitHub
2. Click **New Project → Deploy from GitHub repo**
3. Select your repo (you'll need to push this folder to GitHub first — see below)
4. Railway will detect it's a Node.js app
5. Set the **Root Directory** to `backend`
6. Add these environment variables in Railway → Variables:
   ```
   DATABASE_URL      = (paste your Supabase URI from step 1)
   JWT_SECRET        = (any random string, e.g. roommatch-secret-abc123)
   ANTHROPIC_API_KEY = (your key from console.anthropic.com)
   FRONTEND_URL      = https://your-app.vercel.app
   NODE_ENV          = production
   ```
7. Railway will give you a public URL like `https://roommatch-backend.railway.app`

### 3. Vercel (Frontend) — free

1. Go to **vercel.com** → Sign in with GitHub
2. Click **Add New Project → Import** your GitHub repo
3. Set **Root Directory** to `frontend`
4. Add this environment variable in Vercel → Settings → Environment Variables:
   ```
   VITE_API_URL = https://your-backend.railway.app/api
   ```
   (use the Railway URL from step 2)
5. Click **Deploy** — Vercel builds and gives you a URL

### 4. Update CORS

Go back to Railway → Variables and update:
```
FRONTEND_URL = https://your-actual-vercel-url.vercel.app
```

---

## Push to GitHub (needed for Railway + Vercel)

```bash
cd "C:\Users\PC\OneDrive - Tilburg University\Bureaublad\EIA 2\roommatch"
git init
git add .
git commit -m "Initial RoomMatch commit"
```
Then create a repo on github.com and follow the push instructions.

---

## AI Budget Cap

The AI advisor is capped at **$5 total**. Costs are tracked in the database:
- Each match analysis costs ~$0.001–0.003
- At $5 the AI returns a friendly fallback message instead of calling Claude
- You can raise/lower the cap by editing `backend/routes/ai.js` → `BUDGET_CAP`
- Check current spend: `GET /api/ai/budget`

Also set a hard limit in the Anthropic dashboard: **console.anthropic.com → Settings → Limits → Monthly spend limit → $5**

---

## Local Development

```bash
# Backend
cd backend
npm install
cp .env.example .env   # fill in your DATABASE_URL etc.
npm run dev            # runs on :3001

# Frontend (separate terminal)
cd frontend
npm install
npm run dev            # runs on :5173, proxies /api to :3001
```
