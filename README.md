# Finance Web

Vue 3 frontend for the Spring Boot finance API.

## Setup

```bash
npm install
npm run dev
```

App runs at `http://localhost:5173` and calls the API at `http://localhost:8080` by default (see `.env` / `.env.example`).

Ensure `finance-api` is running and PostgreSQL (or Supabase) is available before signing in.

## Deploy (Vercel)

1. Import the **`finance-web`** repo (not `finance-api`).
2. Set env `VITE_API_BASE_URL` to your public API URL (ngrok or hosted BE), **no spaces**, then deploy.
3. On the API, allow the Vercel origin in `app.cors.allowed-origins` and restart Spring Boot.
4. If using ngrok free, keep the tunnel running; the app sends `ngrok-skip-browser-warning` automatically.
5. After changing `VITE_API_BASE_URL` or the Axios client, **redeploy** so the new build is live.
