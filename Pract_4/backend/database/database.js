const Database = require("better-sqlite3");
const bcrypt = require("bcryptjs");
const path = require("path");

const dbPath = path.join(__dirname, "travel_mate.db");
const db = new Database(dbPath);

db.pragma("foreign_keys = ON");

// Create users table if it does not exist.
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user'
      CHECK(role IN ('admin', 'user')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Create destinations table if it does not exist (preserves existing records).
db.exec(`
  CREATE TABLE IF NOT EXISTS destinations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL
      CHECK(length(trim(name)) >= 3),
    category TEXT NOT NULL
      CHECK(category IN ('beach', 'mountain', 'culture')),
    description TEXT NOT NULL
      CHECK(length(trim(description)) >= 5),
    price INTEGER NOT NULL
      CHECK(price BETWEEN 500 AND 500000),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE INDEX IF NOT EXISTS idx_destinations_name ON destinations (name);
  CREATE INDEX IF NOT EXISTS idx_destinations_category ON destinations (category);
  CREATE INDEX IF NOT EXISTS idx_destinations_price ON destinations (price);
`);

// Default demonstration accounts (passwords hashed with bcrypt).
const defaultUsers = [
  {
    name: "Administrator",
    email: "admin@travelmate.com",
    password: "pass@123",
    role: "admin",
  },
  {
    name: "Traveler",
    email: "user@travelmate.com",
    password: "pass@123",
    role: "user",
  },
];

const findUser = db.prepare("SELECT id FROM users WHERE email = ?");
const insertUser = db.prepare(`
  INSERT INTO users (name, email, password, role)
  VALUES (?, ?, ?, ?)
`);

const createDefaultUsers = db.transaction(() => {
  for (const user of defaultUsers) {
    const existingUser = findUser.get(user.email);
    if (!existingUser) {
      const hashedPassword = bcrypt.hashSync(user.password, 12);
      insertUser.run(user.name, user.email, hashedPassword, user.role);
    }
  }
});

createDefaultUsers();

// Default Travel_Mate destinations (inserted only if matching name is missing).
const defaultDestinations = [
  { name: "Goa", category: "beach", description: "Coastal charm and laid-back days", price: 8000 },
  { name: "Manali", category: "mountain", description: "Pine forests and Himalayan views", price: 5000 },
  { name: "Kashmir", category: "mountain", description: "Still lakes and unforgettable valleys", price: 12000 },
  { name: "Jaipur", category: "culture", description: "Colourful streets and royal history", price: 6000 },
  { name: "Kerala", category: "beach", description: "Backwaters, greenery and spice trails", price: 9000 },
  { name: "Agra", category: "culture", description: "Timeless architecture and stories", price: 4000 },
];

const findDestination = db.prepare("SELECT id FROM destinations WHERE name = ?");
const insertDestination = db.prepare(`
  INSERT INTO destinations (name, category, description, price)
  VALUES (?, ?, ?, ?)
`);

const createDefaultDestinations = db.transaction(() => {
  for (const dest of defaultDestinations) {
    const existing = findDestination.get(dest.name);
    if (!existing) {
      insertDestination.run(dest.name, dest.category, dest.description, dest.price);
    }
  }
});

createDefaultDestinations();

console.log("SQLite database connected successfully.");
console.log("Default accounts checked/created.");
console.log("Default destinations checked/created.");

module.exports = db;
