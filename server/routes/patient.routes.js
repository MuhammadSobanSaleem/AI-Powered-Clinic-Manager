const express = require("express");
const router = express.Router();
const {
  createPatient,
  getAllPatients,
  getPatientById,
  updatePatient,
  deletePatient,
  getPatientHistory,
  getMyProfile,
} = require("../controllers/patient.controller");
const { protect } = require("../middleware/auth.middleware");
const { authorizeRoles } = require("../middleware/role.middleware");

// Get logged-in patient's own profile
router.get("/me", protect, authorizeRoles("patient"), getMyProfile);

// Medical history timeline
router.get(
  "/:id/history",
  protect,
  authorizeRoles("admin", "doctor", "receptionist", "patient"),
  getPatientHistory
);

// Main CRUD
router
  .route("/")
  .get(  protect, authorizeRoles("admin", "doctor", "receptionist"), getAllPatients)
  .post( protect, authorizeRoles("admin", "receptionist"),           createPatient);

router
  .route("/:id")
  .get(    protect, authorizeRoles("admin", "doctor", "receptionist", "patient"), getPatientById)
  .put(    protect, authorizeRoles("admin", "receptionist"),                      updatePatient)
  .delete( protect, authorizeRoles("admin"),                                      deletePatient);

module.exports = router;