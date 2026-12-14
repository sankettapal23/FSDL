# FitPulse — Gym Membership & Workout Plan Tracker (FSDL Mini Project)

Full-Stack Development Lab | React + Vite (`AuthContext`, `fetch` API Wrapper, RBAC Dashboard) • Express • SQLite (`better-sqlite3`) • JWT • Docker

## Features
- **Authentication & Authorization:** User registration (`user` role), bcrypt password hashing, JWT login (`401` on missing/invalid token), and Role-Based Access Control (`admin` vs `user`, `403` on unauthorized mutations).
- **Workout Plan CRUD & Analytics:** Create, read, update, and delete workout plans (`name`, `level`, `duration_weeks`, `price`, `description`), plus live filtering (`name`, `level`, `minPrice`, `maxPrice`), sorting (`sortBy`, `order`), and aggregate summary stats (`COUNT`, `AVG`, `MIN`, `MAX`, `GROUP BY level`).
- **Containerization:** `backend/Dockerfile` + `.dockerignore` for containerized deployment.

## Demo Accounts
| Role | Email | Password |
|---|---|---|
| Admin (Coach) | `admin@fitpulse.com` | `pass@123` |
| Member (User) | `member@fitpulse.com` | `pass@123` |

## Run in VS Code (Command Prompt)

**Terminal 1 (`backend`):**
```bat
cd C:\Users\sanke\OneDrive\Documents\FSDL\FSDL_MiniProject\backend
node server.js
```

**Terminal 2 (`frontend`):**
```bat
cd C:\Users\sanke\OneDrive\Documents\FSDL\FSDL_MiniProject\frontend
npm run dev
```

Open **`http://localhost:5173/`** in your browser.
