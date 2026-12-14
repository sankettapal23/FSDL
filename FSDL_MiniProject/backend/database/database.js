const Database = require("better-sqlite3");
const bcrypt = require("bcryptjs");
const path = require("path");

const dbPath = path.join(__dirname, "fitpulse.db");
const db = new Database(dbPath);

db.pragma("foreign_keys = ON");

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

db.exec(`
  CREATE TABLE IF NOT EXISTS plans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL
      CHECK(length(trim(name)) >= 3),
    level TEXT NOT NULL
      CHECK(level IN ('beginner', 'intermediate', 'advanced')),
    duration_weeks INTEGER NOT NULL
      CHECK(duration_weeks BETWEEN 1 AND 52),
    price INTEGER NOT NULL
      CHECK(price BETWEEN 500 AND 50000),
    description TEXT NOT NULL
      CHECK(length(trim(description)) >= 5),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE INDEX IF NOT EXISTS idx_plans_name ON plans (name);
  CREATE INDEX IF NOT EXISTS idx_plans_level ON plans (level);
  CREATE INDEX IF NOT EXISTS idx_plans_price ON plans (price);
`);

const defaultUsers = [
  { name: "Coach Admin", email: "admin@fitpulse.com", password: "pass@123", role: "admin" },
  { name: "Gym Member", email: "member@fitpulse.com", password: "pass@123", role: "user" },
];

const findUser = db.prepare("SELECT id FROM users WHERE email = ?");
const insertUser = db.prepare("INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)");

db.transaction(() => {
  for (const user of defaultUsers) {
    if (!findUser.get(user.email)) {
      insertUser.run(user.name, user.email, bcrypt.hashSync(user.password, 12), user.role);
    }
  }
})();

const defaultPlans = [
  { name: "Starter Full Body", level: "beginner", duration_weeks: 4, price: 1500, description: "3-day foundational strength and mobility routine" },
  { name: "Fat Burn HIIT", level: "intermediate", duration_weeks: 8, price: 2800, description: "High-intensity interval conditioning and core work" },
  { name: "Hypertrophy Split", level: "intermediate", duration_weeks: 12, price: 4200, description: "Push-pull-legs progressive muscle building program" },
  { name: "Powerlifting Peak", level: "advanced", duration_weeks: 16, price: 6500, description: "Barbell squat, bench, and deadlift strength peaking" },
  { name: "Morning Yoga Flow", level: "beginner", duration_weeks: 6, price: 1800, description: "Flexibility, breathwork, and posture recovery" },
  { name: "Athletic Conditioning", level: "advanced", duration_weeks: 10, price: 5200, description: "Explosive plyometrics, sleds, and endurance" },
];

const findPlan = db.prepare("SELECT id FROM plans WHERE name = ?");
const insertPlan = db.prepare(
  "INSERT INTO plans (name, level, duration_weeks, price, description) VALUES (?, ?, ?, ?, ?)"
);

db.transaction(() => {
  for (const plan of defaultPlans) {
    if (!findPlan.get(plan.name)) {
      insertPlan.run(plan.name, plan.level, plan.duration_weeks, plan.price, plan.description);
    }
  }
})();

console.log("SQLite database (fitpulse.db) connected successfully.");
module.exports = db;
