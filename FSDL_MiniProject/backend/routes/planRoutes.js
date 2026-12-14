const express = require("express");
const router = express.Router();
const authenticateToken = require("../middleware/authMiddleware");
const authorizeRole = require("../middleware/roleMiddleware");
const planController = require("../controllers/planController");

router.get("/summary", authenticateToken, authorizeRole("admin", "user"), planController.getSummary);
router.get("/", authenticateToken, authorizeRole("admin", "user"), planController.getPlans);
router.get("/:id", authenticateToken, authorizeRole("admin", "user"), planController.getPlanById);
router.post("/", authenticateToken, authorizeRole("admin"), planController.createPlan);
router.put("/:id", authenticateToken, authorizeRole("admin"), planController.updatePlan);
router.delete("/:id", authenticateToken, authorizeRole("admin"), planController.deletePlan);

module.exports = router;
