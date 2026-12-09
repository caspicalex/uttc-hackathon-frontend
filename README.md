# Frontend

React + TypeScript + Vite

## API configuration

For local development, create `.env.local` with:

```env
VITE_API_BASE_URL=http://localhost:8080
```

For a Vercel deployment, set `VITE_API_BASE_URL` in the Vercel project's environment variables to the deployed backend's HTTPS Cloud Run URL, then redeploy the frontend. The backend's `FRONTEND_ORIGIN` must be set to the exact public frontend origin (for example, `https://uttc-hackathon-frontend.vercel.app`) and the backend must be redeployed after changing it. The origin must not include a path or trailing slash. The backend also permits HTTPS deployment URLs under `uttc-hackathon-frontend-*.vercel.app` for this project; unrelated Vercel projects are not allowed.

The development server uses `http://localhost:8080` only when `VITE_API_BASE_URL` is unset. Production API requests require the variable; if it is missing, the app shows a configuration error instead of silently sending requests to localhost or the frontend host.
