require("dotenv").config();
const { Pool } = require("pg");

const pool = new Pool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 5432),
  database: process.env.DB_NAME || "travel_mate",
  user: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD,
});

// Log unexpected connection errors from idle clients.
pool.on("error", (err) => {
  console.error("Unexpected PostgreSQL connection error:", err.message);
});

module.exports = pool;
