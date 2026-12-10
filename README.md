# KOTA GROUP INDIA

Multi-portal web, PWA, and Capacitor Android platform for KOTA GROUP INDIA & KECT INDIA.

## Project Folder Structure

```text
├── frontend/             # Vite + React + TypeScript + Tailwind PWA (Vercel-ready)
│   ├── public/           # Static assets & PWA icons
│   ├── src/              # React application source
│   ├── vercel.json       # Vercel Vite build & SPA rewrite configuration
│   └── package.json      # Frontend-only dependencies
├── backend/              # Express + SQLite + WebSocket server
│   ├── server.ts
│   ├── server/
│   └── package.json
├── android/              # Capacitor Android native project
├── scripts/              # Icon generation & APK build scripts
└── capacitor.config.ts
```

## Deploy Frontend on Vercel

1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the project in **Vercel**.
3. Set **Root Directory** to `frontend`.
4. Vercel will automatically pick up `frontend/vercel.json`:
   - **Framework Preset:** `Vite`
   - **Install Command:** `npm install`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
5. *(Optional)* When you later host `backend/` separately, set `VITE_API_BASE_URL` in Vercel Environment Variables to your backend URL.

## Run Frontend Locally

```bash
cd frontend
npm install
npm run dev
```

## Run Backend Locally (Optional)

```bash
cd backend
npm install
npm run dev
```
