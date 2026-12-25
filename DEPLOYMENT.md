# GoldVision Deployment Guide (Render + Netlify)

This repository is structured as a deployment-ready monorepo containing both the **FastAPI backend** and the **React + Vite frontend**.

---

## 1. Deploy Backend on Render

1. Go to [https://render.com](https://render.com) and sign in with GitHub.
2. Click **New → Blueprint** (recommended — uses [render.yaml](render.yaml) automatically) OR **New → Web Service**.
3. Select the repository: **`guptapari2302-png/goldvision-analytics56`**.
4. Confirm these settings (auto-filled by `render.yaml`):
   - **Runtime:** `Python 3` (`PYTHON_VERSION=3.11.11`)
   - **Build Command:** `pip install -r backend/requirements.txt`
   - **Start Command:** `uvicorn backend.main:app --host 0.0.0.0 --port $PORT`
   - **Health Check Path:** `/api/health`
5. *(Optional)* Add environment variables if you have paid keys:
   - `GOLD_API_KEY` (optional)
   - `METALS_API_KEY` (optional)
   - `CACHE_EXPIRATION_SECONDS=30`
6. Click **Deploy Web Service**.
7. Wait for deployment to finish, then verify:
   - `https://<your-render-service>.onrender.com/api/health`
   - Copy your service URL (e.g. `https://goldvision-backend.onrender.com`).

> **Note:** Render's free tier spins down after inactivity; the first request after sleep may take 30–60 seconds while the server wakes up and warms up the ML models.

---

## 2. Deploy Frontend on Netlify

1. Go to [https://netlify.com](https://netlify.com) and sign in with GitHub.
2. Click **Add new site → Import an existing project**.
3. Select the repository: **`guptapari2302-png/goldvision-analytics56`**.
4. Confirm these settings (auto-filled by [netlify.toml](netlify.toml)):
   - **Base directory:** `frontend`
   - **Build command:** `npm run build`
   - **Publish directory:** `dist` (relative to `frontend`)
5. Click **Add environment variables** and add:
   - **Key:** `VITE_API_BASE_URL`
   - **Value:** `https://<your-render-service>.onrender.com/api` *(replace with your actual Render URL + `/api`, no trailing slash)*
6. Click **Deploy site**.
7. Once deployed, open your Netlify URL (`https://<your-site>.netlify.app`) — all charts, live prices, EDA, and ML forecasts will connect to your Render backend!

> **Tip:** If you deploy the frontend from a separate GitHub repo later, just copy the contents of `frontend/` into that repo. `frontend/public/_redirects` is already included for SPA routing.
