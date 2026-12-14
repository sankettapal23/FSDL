const db = require("../database/database");

const LEVELS = ["beginner", "intermediate", "advanced"];
const SORT_COLUMNS = {
  id: "id",
  name: "name",
  level: "level",
  duration_weeks: "duration_weeks",
  price: "price",
  created_at: "created_at",
};
const SORT_ORDERS = { asc: "ASC", desc: "DESC" };

function getValidId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function validatePlan(body) {
  const { name, level, duration_weeks, price, description } = body || {};
  const errors = [];

  if (typeof name !== "string" || name.trim().length < 3 || name.trim().length > 150) {
    errors.push("name must be a string between 3 and 150 characters");
  }
  if (typeof level !== "string" || !LEVELS.includes(level.trim().toLowerCase())) {
    errors.push("level must be one of: " + LEVELS.join(", "));
  }
  if (!Number.isInteger(duration_weeks) || duration_weeks < 1 || duration_weeks > 52) {
    errors.push("duration_weeks must be an integer from 1 to 52");
  }
  if (!Number.isInteger(price) || price < 500 || price > 50000) {
    errors.push("price must be an integer (INR) from 500 to 50000");
  }
  if (typeof description !== "string" || description.trim().length < 5) {
    errors.push("description must be a string with at least 5 characters");
  }

  return {
    errors,
    name: typeof name === "string" ? name.trim() : "",
    level: typeof level === "string" ? level.trim().toLowerCase() : "",
    duration_weeks,
    price,
    description: typeof description === "string" ? description.trim() : "",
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

  if (query.level !== undefined && String(query.level).trim() !== "") {
    const wanted = String(query.level).trim().toLowerCase();
    if (!LEVELS.includes(wanted)) {
      return { error: "level must be one of: " + LEVELS.join(", ") };
    }
    conditions.push("level = ?");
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
    SELECT id, name, level, duration_weeks, price, description, created_at
    FROM plans
    ${whereClause}
    ORDER BY ${sortColumn} ${sortOrder}, id ASC
  `;
  return { sql, params };
}

exports.getSummary = (req, res, next) => {
  try {
    const summary = db
      .prepare(
        `SELECT COUNT(*) AS total_plans,
                COALESCE(ROUND(AVG(price), 2), 0) AS average_price,
                COALESCE(MIN(price), 0) AS minimum_price,
                COALESCE(MAX(price), 0) AS maximum_price,
                COALESCE(SUM(price), 0) AS total_price,
                COALESCE(ROUND(AVG(duration_weeks), 1), 0) AS average_duration_weeks
         FROM plans`
      )
      .get();

    const by_level = db
      .prepare(
        `SELECT level,
                COUNT(*) AS count,
                ROUND(AVG(price), 2) AS average_price
         FROM plans
         GROUP BY level
         ORDER BY level ASC`
      )
      .all();

    res.status(200).json({ summary, by_level });
  } catch (error) {
    next(error);
  }
};

exports.getPlans = (req, res, next) => {
  const built = buildListQuery(req.query);
  if (built.error) {
    return res.status(400).json({ error: built.error });
  }

  try {
    const plans = db.prepare(built.sql).all(...built.params);
    res.status(200).json({ count: plans.length, data: plans });
  } catch (error) {
    next(error);
  }
};

exports.getPlanById = (req, res, next) => {
  const id = getValidId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: "id must be a positive integer" });
  }

  try {
    const plan = db
      .prepare("SELECT id, name, level, duration_weeks, price, description, created_at FROM plans WHERE id = ?")
      .get(id);
    if (!plan) {
      return res.status(404).json({ error: "Workout plan not found" });
    }
    res.status(200).json({ data: plan });
  } catch (error) {
    next(error);
  }
};

exports.createPlan = (req, res, next) => {
  const { errors, name, level, duration_weeks, price, description } = validatePlan(req.body);
  if (errors.length) {
    return res.status(400).json({ error: "Validation failed", details: errors });
  }

  try {
    const result = db
      .prepare("INSERT INTO plans (name, level, duration_weeks, price, description) VALUES (?, ?, ?, ?, ?)")
      .run(name, level, duration_weeks, price, description);

    const plan = db
      .prepare("SELECT id, name, level, duration_weeks, price, description, created_at FROM plans WHERE id = ?")
      .get(result.lastInsertRowid);

    res.status(201).json({ message: "Workout plan created", data: plan });
  } catch (error) {
    next(error);
  }
};

exports.updatePlan = (req, res, next) => {
  const id = getValidId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: "id must be a positive integer" });
  }

  const { errors, name, level, duration_weeks, price, description } = validatePlan(req.body);
  if (errors.length) {
    return res.status(400).json({ error: "Validation failed", details: errors });
  }

  try {
    if (!db.prepare("SELECT id FROM plans WHERE id = ?").get(id)) {
      return res.status(404).json({ error: "Workout plan not found" });
    }

    db.prepare(
      "UPDATE plans SET name = ?, level = ?, duration_weeks = ?, price = ?, description = ? WHERE id = ?"
    ).run(name, level, duration_weeks, price, description, id);

    const updated = db
      .prepare("SELECT id, name, level, duration_weeks, price, description, created_at FROM plans WHERE id = ?")
      .get(id);

    res.status(200).json({ message: "Workout plan updated", data: updated });
  } catch (error) {
    next(error);
  }
};

exports.deletePlan = (req, res, next) => {
  const id = getValidId(req.params.id);
  if (id === null) {
    return res.status(400).json({ error: "id must be a positive integer" });
  }

  try {
    const plan = db
      .prepare("SELECT id, name, level, duration_weeks, price, description, created_at FROM plans WHERE id = ?")
      .get(id);
    if (!plan) {
      return res.status(404).json({ error: "Workout plan not found" });
    }

    db.prepare("DELETE FROM plans WHERE id = ?").run(id);
    res.status(200).json({ message: "Workout plan deleted", data: plan });
  } catch (error) {
    next(error);
  }
};
