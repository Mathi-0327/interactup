# InteractUp Nexus — Supabase & Vercel Deployment Guide

## 1. Local Development (Zero-Config Fallback)
```bash
npm install
npm run dev
```
Open `http://localhost:3000`. Without `.env.local`, the app automatically uses local JSON persistence (`data/nexus-db.json`, with in-memory fallback on read-only serverless filesystems).

---

## 2. Connect Supabase (Auth + Cloud PostgreSQL)
1. Create a new project at [supabase.com/dashboard](https://supabase.com/dashboard).
2. Open **SQL Editor → New Query**, paste the full contents of [`supabase/schema.sql`](supabase/schema.sql), and click **Run**.
   - Creates `profiles` (auto-synced with `auth.users`), `events`, `event_registrations`, `applications`, `enquiries`, `practice_sessions`, `stances`, `site_config`, and `audit_log` with Row-Level Security (RLS) policies.
   - Seeds the initial 7 published events, 3 debate stances, and baseline stats/announcements safely (`on conflict do nothing`).
3. In **Authentication → URL Configuration**, add your site URL and redirect URLs:
   - Site URL: `https://your-domain.vercel.app` (or `http://localhost:3000` for local dev)
   - Redirect URLs:
     - `http://localhost:3000/auth/callback`
     - `https://your-domain.vercel.app/auth/callback`
4. Copy `.env.example` to `.env.local` and fill in your credentials from **Project Settings → API**:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
   SUPABASE_SERVICE_ROLE_KEY=YOUR_SUPABASE_SERVICE_ROLE_KEY
   NEXUS_SESSION_SECRET=replace-with-random-32-char-secret
   ```
5. To grant admin console access (`/admin`) to your account after signing up, run in Supabase SQL Editor:
   ```sql
   update public.profiles set role = 'admin' where email = 'you@yourdomain.com';
   ```

---

## 3. Production Build Verification
```bash
npx tsc --noEmit
npm run build
npm run start
```

---

## 4. Deploy to Vercel
### Option A — Vercel CLI
```bash
vercel login
vercel link
vercel env add NEXT_PUBLIC_SUPABASE_URL production
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY production
vercel env add SUPABASE_SERVICE_ROLE_KEY production
vercel env add NEXUS_SESSION_SECRET production
vercel --prod
```

### Option B — GitHub + Vercel Dashboard
1. Push this repository (`d:\demo`) to GitHub.
2. Import the repository at [vercel.com/new](https://vercel.com/new).
3. Add the four environment variables above in **Project Settings → Environment Variables**.
4. Deploy, then attach your custom domain (e.g. `interactup.in`) under **Project Settings → Domains**.
