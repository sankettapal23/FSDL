require("dotenv").config();
const express = require("express");
const cors = require("cors");

// Initialize SQLite database, tables, default accounts, and sample destinations.
const db = require("./database/database");

const authRoutes = require("./routes/authRoutes");
const destinationRoutes = require("./routes/destinationRoutes");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
  })
);
app.use(express.json());

app.get("/", (req, res) => {
  res.status(200).json({
    message: "Travel_Mate API is running",
  });
});

// Authentication APIs (public).
app.use("/api/auth", authRoutes);

// Protected destination APIs (JWT + Role-Based Access Control).
app.use("/api/destinations", destinationRoutes);

// Unknown route handler.
app.use((req, res) => {
  res.status(404).json({
    error: "Endpoint not found",
    path: req.originalUrl,
  });
});

// Error handler.
app.use((err, req, res, next) => {
  if (err && err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON request body" });
  }
  console.error(err);
  res.status(500).json({
    error: "Internal server error",
  });
});

function startServer() {
  try {
    db.prepare("SELECT 1").get();
    console.log("Connected to SQLite successfully.");

    app.listen(PORT, () => {
      console.log(`Travel_Mate API running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Could not connect to SQLite:", error.message);
    process.exitCode = 1;
  }
}

if (require.main === module) {
  startServer();
}

module.exports = { app };
