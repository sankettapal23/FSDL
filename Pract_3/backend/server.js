require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { body, validationResult } = require("express-validator");
const pool = require("./db");

const app = express();
const PORT = process.env.PORT || 3000;

const CATEGORIES = ["beach", "mountain", "culture"];
const SORT_COLUMNS = {
  id: "id",
  name: "name",
  category: "category",
  price: "price",
  created_at: "created_at",
};
const SORT_ORDERS = {
  asc: "ASC",
  desc: "DESC",
};

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
  })
);
app.use(express.json());

/**
 * Validate a positive integer ID from route parameters.
 */
function getValidId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

/**
 * Shared validation chain for creating and updating destinations.
 */
const destinationValidation = [
  body("name")
    .isString()
    .withMessage("name must be a string with at least 3 characters")
    .trim()
    .isLength({ min: 3, max: 150 })
    .withMessage("name must be between 3 and 150 characters"),
  body("category")
    .isString()
    .withMessage("category must be one of: " + CATEGORIES.join(", "))
    .trim()
    .toLowerCase()
    .isIn(CATEGORIES)
    .withMessage("category must be one of: " + CATEGORIES.join(", ")),
  body("description")
    .isString()
    .withMessage("description must be a string with at least 5 characters")
    .trim()
    .isLength({ min: 5 })
    .withMessage("description must be a string with at least 5 characters"),
  body("price")
    .custom((value) => Number.isInteger(value) && value >= 500 && value <= 500000)
    .withMessage("price must be an integer (INR per person) from 500 to 500000"),
];

/**
 * Build parameterized WHERE and ORDER BY clauses for GET /api/destinations.
 */
function buildListQuery(query) {
  const conditions = [];
  const params = [];

  const searchTerm = query.name ?? query.search;
  if (searchTerm !== undefined && String(searchTerm).trim() !== "") {
    params.push(`%${String(searchTerm).trim()}%`);
    conditions.push(`name ILIKE $${params.length}`);
  }

  if (query.category !== undefined && String(query.category).trim() !== "") {
    const wantedCategory = String(query.category).trim().toLowerCase();
    if (!CATEGORIES.includes(wantedCategory)) {
      return { error: "category must be one of: " + CATEGORIES.join(", ") };
    }
    params.push(wantedCategory);
    conditions.push(`category = $${params.length}`);
  }

  let minPrice = null;
  if (query.minPrice !== undefined && String(query.minPrice).trim() !== "") {
    minPrice = Number(query.minPrice);
    if (!Number.isInteger(minPrice) || minPrice < 0) {
      return { error: "minPrice must be a non-negative integer" };
    }
    params.push(minPrice);
    conditions.push(`price >= $${params.length}`);
  }

  let maxPrice = null;
  if (query.maxPrice !== undefined && String(query.maxPrice).trim() !== "") {
    maxPrice = Number(query.maxPrice);
    if (!Number.isInteger(maxPrice) || maxPrice < 0) {
      return { error: "maxPrice must be a non-negative integer" };
    }
    params.push(maxPrice);
    conditions.push(`price <= $${params.length}`);
  }

  if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) {
    return { error: "minPrice cannot be greater than maxPrice" };
  }

  const sortKey = query.sortBy ? String(query.sortBy).trim() : "id";
  const sortColumn = SORT_COLUMNS[sortKey];
  if (!sortColumn) {
    return {
      error: "sortBy must be one of: " + Object.keys(SORT_COLUMNS).join(", "),
    };
  }

  const orderKey = query.order ? String(query.order).trim().toLowerCase() : "asc";
  const sortOrder = SORT_ORDERS[orderKey];
  if (!sortOrder) {
    return { error: "order must be asc or desc" };
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const sql = `
    SELECT id, name, category, description, price, created_at
    FROM destinations
    ${whereClause}
    ORDER BY ${sortColumn} ${sortOrder}, id ASC
  `;

  return { sql, params };
}

// Health check
app.get("/", (req, res) => {
  res.status(200).json({ message: "Travel_Mate API is running" });
});

// Aggregate summary (defined before /api/destinations/:id so "summary" is not treated as an ID)
app.get("/api/destinations/summary", async (req, res, next) => {
  try {
    const overallResult = await pool.query(`
      SELECT COUNT(*)::int AS total_destinations,
             COALESCE(ROUND(AVG(price), 2)::float, 0) AS average_price,
             COALESCE(MIN(price)::int, 0) AS minimum_price,
             COALESCE(MAX(price)::int, 0) AS maximum_price,
             COALESCE(SUM(price)::int, 0) AS total_price
      FROM destinations
    `);

    const byCategoryResult = await pool.query(`
      SELECT category,
             COUNT(*)::int AS count,
             ROUND(AVG(price), 2)::float AS average_price
      FROM destinations
      GROUP BY category
      ORDER BY category ASC
    `);

    res.status(200).json({
      summary: overallResult.rows[0],
      by_category: byCategoryResult.rows,
    });
  } catch (err) {
    next(err);
  }
});

// READ - list destinations with optional filtering & sorting
app.get("/api/destinations", async (req, res, next) => {
  const built = buildListQuery(req.query);
  if (built.error) {
    return res.status(400).json({ error: built.error });
  }

  try {
    const result = await pool.query(built.sql, built.params);
    res.status(200).json({
      count: result.rows.length,
      data: result.rows,
    });
  } catch (err) {
    next(err);
  }
});

// READ - get one destination by ID
app.get("/api/destinations/:id", async (req, res, next) => {
  const id = getValidId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: "id must be a positive integer" });
  }

  try {
    const result = await pool.query(
      `SELECT id, name, category, description, price, created_at
       FROM destinations
       WHERE id = $1`,
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Destination not found" });
    }
    res.status(200).json({ data: result.rows[0] });
  } catch (err) {
    next(err);
  }
});

// CREATE - insert a validated destination
app.post("/api/destinations", destinationValidation, async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: "Validation failed",
      details: errors.array().map((e) => e.msg),
    });
  }

  const { name, category, description, price } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO destinations (name, category, description, price)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, category, description, price, created_at`,
      [name, category, description, price]
    );
    res.status(201).json({
      message: "Destination created",
      data: result.rows[0],
    });
  } catch (err) {
    next(err);
  }
});

// UPDATE - replace a destination's details
app.put("/api/destinations/:id", destinationValidation, async (req, res, next) => {
  const id = getValidId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: "id must be a positive integer" });
  }

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: "Validation failed",
      details: errors.array().map((e) => e.msg),
    });
  }

  const { name, category, description, price } = req.body;
  try {
    const result = await pool.query(
      `UPDATE destinations
       SET name = $1, category = $2, description = $3, price = $4
       WHERE id = $5
       RETURNING id, name, category, description, price, created_at`,
      [name, category, description, price, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Destination not found" });
    }
    res.status(200).json({
      message: "Destination updated",
      data: result.rows[0],
    });
  } catch (err) {
    next(err);
  }
});

// DELETE - remove a destination by ID
app.delete("/api/destinations/:id", async (req, res, next) => {
  const id = getValidId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: "id must be a positive integer" });
  }

  try {
    const result = await pool.query(
      `DELETE FROM destinations
       WHERE id = $1
       RETURNING id, name, category, description, price, created_at`,
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Destination not found" });
    }
    res.status(200).json({
      message: "Destination deleted",
      data: result.rows[0],
    });
  } catch (err) {
    next(err);
  }
});

// JSON response for unknown routes
app.use((req, res) => {
  res.status(404).json({
    error: "Endpoint not found",
    path: req.originalUrl,
  });
});

// Final error handler (catches malformed JSON and unexpected database errors)
app.use((err, req, res, next) => {
  if (err && err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON request body" });
  }
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

async function startServer() {
  try {
    await pool.query("SELECT 1");
    console.log("Connected to PostgreSQL successfully.");
    app.listen(PORT, () => {
      console.log(`Travel_Mate API running at http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Could not connect to PostgreSQL:", err.message);
    process.exitCode = 1;
  }
}

if (require.main === module) {
  startServer();
}

module.exports = { app, buildListQuery, getValidId };
