# TinnyURL 🔗

A clean, modern URL shortener built with React + Vite + Node.js + Express + Supabase.

## Stack
- **Frontend**: React 18 + Vite + TypeScript + Tailwind CSS v3
- **Backend**: Node.js + Express + TypeScript
- **Database**: Supabase (PostgreSQL)
- **Auth**: Supabase Auth
- **Hosting**: Render.com (free tier)

## Local Development

### 1. Clone the repo
```bash
git clone <your-repo-url>
cd tinny-url
```

### 2. Setup Backend
```bash
cd server
cp .env.example .env
# Fill in SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, FRONTEND_URL
npm install
npm run dev
```

### 3. Setup Frontend
```bash
cd client
# .env is already filled in
npm install
npm run dev
```

Frontend runs on http://localhost:5173
Backend runs on http://localhost:3001

## Deployment (Render.com)

1. Push this repo to GitHub
2. In Render Dashboard → New → Blueprint → connect your repo
3. Render reads `render.yaml` and creates both services automatically
4. Set `SUPABASE_SERVICE_ROLE_KEY` manually in tinnyurl-api environment variables

## Supabase Setup
Project: `yygqydjtdjaqzokrosoe` (ap-southeast-1)
Tables: `urls`, `clicks`
Functions: `get_public_stats`, `get_user_urls`, `get_click_analytics`
