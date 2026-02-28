const express = require("express");
const router = express.Router();
const {
  getProfile,
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  updateProfile,
  getUserAnalytics,
} = require("../controllers/user.controller");
const { protect } = require("../middleware/auth.middleware");
const { authorizeRoles } = require("../middleware/role.middleware");

// Profile (any authenticated user)
router.get("/profile", protect, getProfile);
router.put("/profile", protect, updateProfile);

// Analytics (admin only)
router.get("/analytics", protect, authorizeRoles("admin"), getUserAnalytics);

// Admin CRUD
router
  .route("/")
  .get(protect, getAllUsers)
  .post(protect, authorizeRoles("admin"), createUser);

router
  .route("/:id")
  .get(protect, authorizeRoles("admin"), getUserById)
  .put(protect, authorizeRoles("admin"), updateUser)
  .delete(protect, authorizeRoles("admin"), deleteUser);

module.exports = router;
