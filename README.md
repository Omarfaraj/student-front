# SchoolFlow Frontend (Vercel)

Lightweight Next.js UI-only frontend for SchoolFlow. Contains **zero** database credentials, SQL migrations, or backend secrets — all `/api/*` requests proxy cleanly to your private Railway Backend via `BACKEND_API_URL`.

## Deploy on Vercel
1. Push this `frontend/` folder to its own GitHub repository (public or private).
2. Import into Vercel and add ONE environment variable:
   - `BACKEND_API_URL="https://student-waaa-production.up.railway.app"`
3. Deploy!
