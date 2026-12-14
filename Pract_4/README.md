# Travel_Mate - JWT Authentication & Role-Based Access Control (Practical 4)

Full-Stack Development Lab | SQLite (`better-sqlite3`) • Express • JWT • React (Axios)

Extends the **Travel_Mate** project with user registration, login, password hashing (`bcryptjs`), signed JWT verification middleware, Role-Based Access Control (`admin` vs `user`), and an Axios-integrated React UI.

## Folder Structure

- `backend/database/database.js` — SQLite (`travel_mate.db`) initialization, schema creation (`users`, `destinations`), and safe seeding
- `backend/controllers/authController.js` — User registration (`user` role) and login (JWT issuance)
- `backend/controllers/destinationController.js` — SQLite destination CRUD, filtering, sorting, and aggregate summary
- `backend/middleware/authMiddleware.js` — Bearer JWT verification (`401` if missing/invalid)
- `backend/middleware/roleMiddleware.js` — Role authorization (`403` if role not permitted)
- `backend/routes/authRoutes.js` & `backend/routes/destinationRoutes.js`
- `frontend/` — TravelMate React + Vite app with Axios (`src/services/api.js`), Login, Register, and role-aware Destinations management
- `Travel_Mate_Expt4_API.postman_collection.json` — Complete Postman collection (`1`–`14`)

## Default Demo Accounts

| Account | Email | Password | Role |
|---|---|---|---|
| Administrator | `admin@travelmate.com` | `pass@123` | `admin` |
| Traveler | `user@travelmate.com` | `pass@123` | `user` |

## Role Permission Matrix

| Operation | Endpoint | Admin | User | Unauthenticated |
|---|---|---|---|---|
| Register / Login | `POST /api/auth/*` | Public | Public | Public |
| View destinations & summary | `GET /api/destinations*` | Allowed (200) | Allowed (200) | Denied (401) |
| Create destination | `POST /api/destinations` | Allowed (201) | Denied (403) | Denied (401) |
| Update destination | `PUT /api/destinations/:id` | Allowed (200) | Denied (403) | Denied (401) |
| Delete destination | `DELETE /api/destinations/:id` | Allowed (200) | Denied (403) | Denied (401) |

## Run in VS Code (Command Prompt)

**Terminal 1 (`backend`):**
```bat
cd C:\Users\sanke\OneDrive\Documents\FSDL\Pract_4\backend
node server.js
```

**Terminal 2 (`frontend`):**
```bat
cd C:\Users\sanke\OneDrive\Documents\FSDL\Pract_4\frontend
npm run dev
```

Open **`http://localhost:5173/login`** in your browser.
