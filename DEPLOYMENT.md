# InteractUp Nexus — Supabase & Render Deployment Guide

## 1. Local Development
```bash
npm install
npm run dev
```
Open `http://localhost:3000`. With `.env.local` configured, all Auth & data persist in Supabase PostgreSQL; without `.env.local`, the app automatically uses local JSON persistence (`data/nexus-db.json`).

---

## 2. Supabase Setup (Auth + Cloud PostgreSQL)
1. Create or open your project at [supabase.com/dashboard](https://supabase.com/dashboard).
2. Open **SQL Editor → New Query**, paste [`supabase/schema.sql`](supabase/schema.sql), and click **Run**.
3. Copy your project keys from **Project Settings → API Keys**:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` (Publishable / `anon` key)
   - `SUPABASE_SERVICE_ROLE_KEY` (Secret / `service_role` key)
4. Put them in `d:\demo\.env.local` for local testing (see [`.env.example`](.env.example)).
5. After signing up your account on `/signup`, promote it to admin in Supabase SQL Editor:
   ```sql
   update public.profiles set role = 'admin' where email = 'you@yourdomain.com';
   ```

---

## 3. Production Build Check
```bash
npx tsc --noEmit
npm run build
npm run start
```

---

## 4. Deploy to Render (Recommended — Node.js from GitHub)

### Option A — One-Click Blueprint (`render.yaml` included)
1. Log in to [dashboard.render.com](https://dashboard.render.com) (using GitHub or email — no Google sign-in required).
2. Click **New + → Blueprint**.
3. Connect your GitHub account and select **`Mathi-0327/interactup`**.
4. Render automatically reads [`render.yaml`](render.yaml) (`npm ci --include=dev && npm run build`, `npm run start`, Node `22.14.0`, and auto-generates `NEXUS_SESSION_SECRET`).
5. Paste your 3 Supabase environment variables when prompted:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
6. Click **Apply** and wait for the build to go live (`https://interactup-nexus.onrender.com`).

### Option B — Manual Web Service on Render
1. Click **New + → Web Service** and select `Mathi-0327/interactup`.
2. **Runtime:** `Node`
3. **Build Command:** `npm ci --include=dev && npm run build`
4. **Start Command:** `npm run start`
5. Add Environment Variables: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXUS_SESSION_SECRET`.
6. Click **Create Web Service**.

---

## 5. Finalize Supabase Redirect URLs & Custom Domain (`interactup.in`)
1. Copy your live Render URL (e.g., `https://interactup-nexus.onrender.com`).
2. In **Supabase → Authentication → URL Configuration**:
   - Set **Site URL** to `https://interactup-nexus.onrender.com` (or `https://interactup.in` once connected).
   - Add to **Redirect URLs**:
     - `http://localhost:3000/auth/callback`
     - `https://interactup-nexus.onrender.com/auth/callback`
     - `https://interactup.in/auth/callback`
3. *(Optional)* Add custom domain `interactup.in` in **Render → Service Settings → Custom Domains**.
