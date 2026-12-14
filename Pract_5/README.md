# Travel_Mate - React Frontend Architecture & Integration (Practical 5)

Full-Stack Development Lab | React + Vite (`AuthContext`, `fetch` API Wrapper, RBAC Dashboard) • Express • SQLite

Implements the Practical 5 React frontend architecture for the **Travel_Mate** Destinations Management System:

## Frontend Architecture (`frontend/`)

- `index.html` — Root HTML container (`<div id="root"></div>`) loading `/src/main.jsx`
- `vite.config.js` — Vite React plugin and `/api` development proxy to `http://localhost:3000`
- `src/main.jsx` — Wraps `<App />` in `<StrictMode>` and `<AuthProvider>`
- `src/App.jsx` — State-driven Authentication Gate (`isAuthenticated ? <Dashboard /> : <Login />`)
- `src/api.jsx` — Centralized `fetch` wrapper (`api(path, { method, body })`), `localStorage` helpers (`tm_token`, `tm_user`), Bearer token attachment, and status-preserving error normalization
- `src/AuthContext.jsx` — Shared auth state (`user`, `isAuthenticated`, `isAdmin`, `login`, `logout`) via `useContext` + `useMemo` and `useAuth()` hook
- `src/Login.jsx` — Unified Login & Register form (`mode` toggle, controlled inputs, client validation, auto-login after registration)
- `src/Dashboard.jsx` — Topbar with user name, role badge (`.badge-admin`), Logout button, summary stats, search/category/price/sort filters, and Admin-only create/edit/delete destination controls (`401` automatically logs out)
- `src/App.css` & `src/index.css` — Layout, panels, cards, forms, and status banners

## Default Demo Accounts

| Account | Email | Password | Role |
|---|---|---|---|
| Administrator | `admin@travelmate.com` | `pass@123` | `admin` |
| Traveler | `user@travelmate.com` | `pass@123` | `user` |

## Run in VS Code (Command Prompt)

**Terminal 1 (`backend`):**
```bat
cd C:\Users\sanke\OneDrive\Documents\FSDL\Pract_5\backend
node server.js
```

**Terminal 2 (`frontend`):**
```bat
cd C:\Users\sanke\OneDrive\Documents\FSDL\Pract_5\frontend
npm run dev
```

Open **`http://localhost:5173/`** in your browser.
