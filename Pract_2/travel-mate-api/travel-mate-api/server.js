const express = require("express");
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

const CATEGORIES = ["beach", "mountain", "culture"];

// Sample in-memory data (same destinations as the Travel_Mate website);
// resets after a server restart.
let destinations = [
  { id: 1, name: "Goa",     category: "beach",    description: "Coastal charm and laid-back days",       price: 8000 },
  { id: 2, name: "Manali",  category: "mountain", description: "Pine forests and Himalayan views",       price: 5000 },
  { id: 3, name: "Kashmir", category: "mountain", description: "Still lakes and unforgettable valleys",  price: 12000 },
  { id: 4, name: "Jaipur",  category: "culture",  description: "Colourful streets and royal history",    price: 6000 },
  { id: 5, name: "Kerala",  category: "beach",    description: "Backwaters, greenery and spice trails",  price: 9000 },
  { id: 6, name: "Agra",    category: "culture",  description: "Timeless architecture and stories",      price: 4000 }
];
let nextId = 7;

// Shared request validation for POST and PUT.
function validateDestination(body) {
  const { name, category, description, price } = body || {};
  const errors = [];

  if (typeof name !== "string" || name.trim().length < 3)
    errors.push("name must be a string with at least 3 characters");
  if (typeof category !== "string" || !CATEGORIES.includes(category.trim().toLowerCase()))
    errors.push("category must be one of: " + CATEGORIES.join(", "));
  if (typeof description !== "string" || description.trim().length < 5)
    errors.push("description must be a string with at least 5 characters");
  if (!Number.isInteger(price) || price < 500 || price > 500000)
    errors.push("price must be an integer (INR per person) from 500 to 500000");

  return errors;
}

// Health check
app.get("/", (req, res) => {
  res.status(200).json({ message: "Travel_Mate API is running" });
});

// READ - list destinations (optional filter: /api/destinations?category=beach)
app.get("/api/destinations", (req, res) => {
  const { category } = req.query;
  if (category === undefined)
    return res.status(200).json({ data: destinations });

  const wanted = String(category).trim().toLowerCase();
  if (!CATEGORIES.includes(wanted))
    return res.status(400).json({ error: "category must be one of: " + CATEGORIES.join(", ") });

  res.status(200).json({ data: destinations.filter(d => d.category === wanted) });
});

// READ - get one destination
app.get("/api/destinations/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0)
    return res.status(400).json({ error: "id must be a positive integer" });

  const destination = destinations.find(d => d.id === id);
  if (!destination) return res.status(404).json({ error: "Destination not found" });

  res.status(200).json({ data: destination });
});

// CREATE
app.post("/api/destinations", (req, res) => {
  const errors = validateDestination(req.body);
  if (errors.length)
    return res.status(400).json({ error: "Validation failed", details: errors });

  const { name, category, description, price } = req.body;
  const destination = {
    id: nextId++,
    name: name.trim(),
    category: category.trim().toLowerCase(),
    description: description.trim(),
    price
  };
  destinations.push(destination);
  res.status(201).json({ message: "Destination created", data: destination });
});

// UPDATE
app.put("/api/destinations/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0)
    return res.status(400).json({ error: "id must be a positive integer" });

  const destination = destinations.find(d => d.id === id);
  if (!destination) return res.status(404).json({ error: "Destination not found" });

  const errors = validateDestination(req.body);
  if (errors.length)
    return res.status(400).json({ error: "Validation failed", details: errors });

  const { name, category, description, price } = req.body;
  destination.name = name.trim();
  destination.category = category.trim().toLowerCase();
  destination.description = description.trim();
  destination.price = price;
  res.status(200).json({ message: "Destination updated", data: destination });
});

// DELETE
app.delete("/api/destinations/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0)
    return res.status(400).json({ error: "id must be a positive integer" });

  const index = destinations.findIndex(d => d.id === id);
  if (index === -1) return res.status(404).json({ error: "Destination not found" });

  const deleted = destinations.splice(index, 1)[0];
  res.status(200).json({ message: "Destination deleted", data: deleted });
});

// Return a JSON 404 for unknown routes.
app.use((req, res) => {
  res.status(404).json({ error: "Endpoint not found", path: req.originalUrl });
});

// Final error handler (also catches malformed JSON bodies).
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Travel_Mate API running at http://localhost:${PORT}`);
});
