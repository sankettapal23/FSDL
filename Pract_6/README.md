# Practical 6: Deployment & CI/CD (Docker + Render + GitHub Actions)

1. **Docker Containerization (`Pract_3/backend/Dockerfile`)**
   - Containerizes the Express + PostgreSQL backend on `node:22-alpine`.
   - Build & run locally (if Docker is installed):
     ```bat
     cd C:\Users\sanke\OneDrive\Documents\FSDL\Pract_3\backend
     docker build -t travel-mate-backend .
     docker run -p 3000:3000 --env-file .env travel-mate-backend
     ```

2. **Cloud Deployment**
   - **Backend + PostgreSQL:** Deployed on **Render** (`Pract_3/backend` + Render PostgreSQL).
   - **Frontend:** Deployed as a **Render Static Site** (or **Vercel / Netlify** with Root Directory `Pract_3/frontend`, Build Command `npm run build`, Publish Directory `dist`, and `VITE_API_URL` set to your Render backend URL).

3. **CI/CD Pipeline (`.github/workflows/ci-cd.yml`)**
   - Runs automatically on every `git push` to `main`:
     1. Checks backend syntax (`node --check server.js db.js`) and builds the React frontend (`npm run build`).
     2. Triggers automatic Render redeployment via `RENDER_DEPLOY_HOOK_URL` (stored in GitHub **Settings → Secrets and variables → Actions**).
