const express = require("express");
const router = express.Router();
const authenticateToken = require("../middleware/authMiddleware");
const authorizeRole = require("../middleware/roleMiddleware");
const destinationController = require("../controllers/destinationController");

// GET: Aggregate summary (Admin and User). Defined before /:id.
router.get(
  "/summary",
  authenticateToken,
  authorizeRole("admin", "user"),
  destinationController.getSummary
);

// GET: View all destinations (Admin and User).
router.get(
  "/",
  authenticateToken,
  authorizeRole("admin", "user"),
  destinationController.getDestinations
);

// GET: View one destination (Admin and User).
router.get(
  "/:id",
  authenticateToken,
  authorizeRole("admin", "user"),
  destinationController.getDestinationById
);

// POST: Add destination (Admin only).
router.post(
  "/",
  authenticateToken,
  authorizeRole("admin"),
  destinationController.createDestination
);

// PUT: Update destination (Admin only).
router.put(
  "/:id",
  authenticateToken,
  authorizeRole("admin"),
  destinationController.updateDestination
);

// DELETE: Delete destination (Admin only).
router.delete(
  "/:id",
  authenticateToken,
  authorizeRole("admin"),
  destinationController.deleteDestination
);

module.exports = router;
