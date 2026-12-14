# Travel_Mate - Database Integration with Backend APIs (Practical 3)

Full-Stack Development Lab | React • Node.js • Express • PostgreSQL

Extends the **Travel_Mate** project from Practical 1 (React UI) and Practical 2 (`/api/destinations` REST API) by replacing in-memory destination storage with **PostgreSQL**, adding filtering, sorting, aggregate summary statistics, request validation (`express-validator`), and React frontend integration.

## Folder Structure

- `database/compose.yaml` — Docker Compose configuration for PostgreSQL (`postgres:18.6`, container `travel-mate-postgres`, database `travel_mate`)
- `database/schema.sql` — `destinations` table (`SERIAL`, `CHECK` constraints, `TIMESTAMPTZ`) and indexes
- `database/seed.sql` — Initial 6 Travel_Mate destinations (Goa, Manali, Kashmir, Jaipur, Kerala, Agra)
- `database/queries.sql` — Filtering, sorting, and aggregate SQL verification queries
- `backend/` — Express REST API connected to PostgreSQL via `pg` (`Pool`) and `dotenv`
- `frontend/` — TravelMate React + Vite frontend wired to the Express API
- `Travel_Mate_Expt3_API.postman_collection.json` — Postman test suite (`A`–`Q`)

## Setup & Run

### 1. Start PostgreSQL and initialize the database
Using Docker (see `database/compose.yaml`):
```powershell
cd C:\Users\sanke\OneDrive\Documents\FSDL\Pract_3\database
docker compose pull
docker compose up -d
```
Load schema and seed records:
```powershell
Get-Content schema.sql | docker exec -i travel-mate-postgres psql -U postgres -d travel_mate
Get-Content seed.sql | docker exec -i travel-mate-postgres psql -U postgres -d travel_mate
```
*(Or run `schema.sql` and `seed.sql` in pgAdmin / local `psql` against database `travel_mate`, and update `backend/.env` with your PostgreSQL password.)*

### 2. Start the Express backend (`http://localhost:3000`)
*(Note: If the Practical 2 server is still running on port 3000, stop it first.)*
```powershell
cd C:\Users\sanke\OneDrive\Documents\FSDL\Pract_3\backend
node server.js
```

### 3. Start the React frontend (`http://localhost:5173`)
```powershell
cd C:\Users\sanke\OneDrive\Documents\FSDL\Pract_3\frontend
npx.cmd vite
```

## API Endpoints

| Method | Endpoint | Purpose | Status |
|---|---|---|---|
| GET | `/` | API health check | 200 |
| GET | `/api/destinations` | List with `?name=`, `?category=`, `?minPrice=`, `?maxPrice=`, `?sortBy=`, `?order=` | 200 / 400 |
| GET | `/api/destinations/summary` | Aggregate stats (`COUNT`, `AVG`, `MIN`, `MAX`, `SUM`, `GROUP BY category`) | 200 |
| GET | `/api/destinations/:id` | Get one destination by ID | 200 / 400 / 404 |
| POST | `/api/destinations` | Create validated destination | 201 / 400 |
| PUT | `/api/destinations/:id` | Update validated destination | 200 / 400 / 404 |
| DELETE | `/api/destinations/:id` | Delete destination | 200 / 400 / 404 |
