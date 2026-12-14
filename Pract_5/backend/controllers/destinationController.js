const db = require("../database/database");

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

function getValidId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function validateDestination(body) {
  const { name, category, description, price } = body || {};
  const errors = [];

  if (typeof name !== "string" || name.trim().length < 3 || name.trim().length > 150) {
    errors.push("name must be a string between 3 and 150 characters");
  }
  if (typeof category !== "string" || !CATEGORIES.includes(category.trim().toLowerCase())) {
    errors.push("category must be one of: " + CATEGORIES.join(", "));
  }
  if (typeof description !== "string" || description.trim().length < 5) {
    errors.push("description must be a string with at least 5 characters");
  }
  if (!Number.isInteger(price) || price < 500 || price > 500000) {
    errors.push("price must be an integer (INR per person) from 500 to 500000");
  }

  return {
    errors,
    name: typeof name === "string" ? name.trim() : "",
    category: typeof category === "string" ? category.trim().toLowerCase() : "",
    description: typeof description === "string" ? description.trim() : "",
    price,
  };
}

function buildListQuery(query) {
  const conditions = [];
  const params = [];

  const searchTerm = query.name ?? query.search;
  if (searchTerm !== undefined && String(searchTerm).trim() !== "") {
    conditions.push("LOWER(name) LIKE LOWER(?)");
    params.push(`%${String(searchTerm).trim()}%`);
  }

  if (query.category !== undefined && String(query.category).trim() !== "") {
    const wanted = String(query.category).trim().toLowerCase();
    if (!CATEGORIES.includes(wanted)) {
      return { error: "category must be one of: " + CATEGORIES.join(", ") };
    }
    conditions.push("category = ?");
    params.push(wanted);
  }

  let minPrice = null;
  if (query.minPrice !== undefined && String(query.minPrice).trim() !== "") {
    minPrice = Number(query.minPrice);
    if (!Number.isInteger(minPrice) || minPrice < 0) {
      return { error: "minPrice must be a non-negative integer" };
    }
    conditions.push("price >= ?");
    params.push(minPrice);
  }

  let maxPrice = null;
  if (query.maxPrice !== undefined && String(query.maxPrice).trim() !== "") {
    maxPrice = Number(query.maxPrice);
    if (!Number.isInteger(maxPrice) || maxPrice < 0) {
      return { error: "maxPrice must be a non-negative integer" };
    }
    conditions.push("price <= ?");
    params.push(maxPrice);
  }

  if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) {
    return { error: "minPrice cannot be greater than maxPrice" };
  }

  const sortKey = query.sortBy ? String(query.sortBy).trim() : "id";
  const sortColumn = SORT_COLUMNS[sortKey];
  if (!sortColumn) {
    return { error: "sortBy must be one of: " + Object.keys(SORT_COLUMNS).join(", ") };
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

// GET aggregate destination summary.
exports.getSummary = (req, res, next) => {
  try {
    const overall = db
      .prepare(
        `SELECT COUNT(*) AS total_destinations,
                COALESCE(ROUND(AVG(price), 2), 0) AS average_price,
                COALESCE(MIN(price), 0) AS minimum_price,
                COALESCE(MAX(price), 0) AS maximum_price,
                COALESCE(SUM(price), 0) AS total_price
         FROM destinations`
      )
      .get();

    const byCategory = db
      .prepare(
        `SELECT category,
                COUNT(*) AS count,
                ROUND(AVG(price), 2) AS average_price
         FROM destinations
         GROUP BY category
         ORDER BY category ASC`
      )
      .all();

    res.status(200).json({
      summary: overall,
      by_category: byCategory,
    });
  } catch (error) {
    next(error);
  }
};

// GET all destinations (with optional filtering and sorting).
exports.getDestinations = (req, res, next) => {
  const built = buildListQuery(req.query);
  if (built.error) {
    return res.status(400).json({ error: built.error });
  }

  try {
    const destinations = db.prepare(built.sql).all(...built.params);
    res.status(200).json({
      count: destinations.length,
      data: destinations,
    });
  } catch (error) {
    next(error);
  }
};

// GET one destination by ID.
exports.getDestinationById = (req, res, next) => {
  const id = getValidId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: "id must be a positive integer" });
  }

  try {
    const destination = db
      .prepare(
        `SELECT id, name, category, description, price, created_at
         FROM destinations
         WHERE id = ?`
      )
      .get(id);

    if (!destination) {
      return res.status(404).json({ error: "Destination not found" });
    }

    res.status(200).json({ data: destination });
  } catch (error) {
    next(error);
  }
};

// POST create destination (Admin only).
exports.createDestination = (req, res, next) => {
  const { errors, name, category, description, price } = validateDestination(req.body);
  if (errors.length) {
    return res.status(400).json({
      error: "Validation failed",
      details: errors,
    });
  }

  try {
    const result = db
      .prepare(
        `INSERT INTO destinations (name, category, description, price)
         VALUES (?, ?, ?, ?)`
      )
      .run(name, category, description, price);

    const destination = db
      .prepare(
        `SELECT id, name, category, description, price, created_at
         FROM destinations
         WHERE id = ?`
      )
      .get(result.lastInsertRowid);

    res.status(201).json({
      message: "Destination created",
      data: destination,
    });
  } catch (error) {
    next(error);
  }
};

// PUT update destination (Admin only).
exports.updateDestination = (req, res, next) => {
  const id = getValidId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: "id must be a positive integer" });
  }

  const { errors, name, category, description, price } = validateDestination(req.body);
  if (errors.length) {
    return res.status(400).json({
      error: "Validation failed",
      details: errors,
    });
  }

  try {
    const existing = db.prepare("SELECT id FROM destinations WHERE id = ?").get(id);
    if (!existing) {
      return res.status(404).json({ error: "Destination not found" });
    }

    db.prepare(
      `UPDATE destinations
       SET name = ?, category = ?, description = ?, price = ?
       WHERE id = ?`
    ).run(name, category, description, price, id);

    const updatedDestination = db
      .prepare(
        `SELECT id, name, category, description, price, created_at
         FROM destinations
         WHERE id = ?`
      )
      .get(id);

    res.status(200).json({
      message: "Destination updated",
      data: updatedDestination,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE destination (Admin only).
exports.deleteDestination = (req, res, next) => {
  const id = getValidId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: "id must be a positive integer" });
  }

  try {
    const destination = db
      .prepare(
        `SELECT id, name, category, description, price, created_at
         FROM destinations
         WHERE id = ?`
      )
      .get(id);

    if (!destination) {
      return res.status(404).json({ error: "Destination not found" });
    }

    db.prepare("DELETE FROM destinations WHERE id = ?").run(id);

    res.status(200).json({
      message: "Destination deleted",
      data: destination,
    });
  } catch (error) {
    next(error);
  }
};
