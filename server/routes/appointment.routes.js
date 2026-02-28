const express = require("express");
const router = express.Router();
const {
  bookAppointment,
  getAllAppointments,
  getAppointmentById,
  updateAppointmentStatus,
  updateAppointment,
  cancelAppointment,
  getDoctorSchedule,
  getAppointmentAnalytics,
} = require("../controllers/appointment.controller");
const { protect } = require("../middleware/auth.middleware");
const { authorizeRoles } = require("../middleware/role.middleware");

// Analytics
router.get(
  "/analytics",
  protect,
  authorizeRoles("admin", "doctor"),
  getAppointmentAnalytics
);

// Doctor schedule
router.get(
  "/schedule/:doctorId",
  protect,
  authorizeRoles("admin", "doctor", "receptionist"),
  getDoctorSchedule
);

// Update status
router.put(
  "/:id/status",
  protect,
  authorizeRoles("admin", "doctor", "receptionist"),
  updateAppointmentStatus
);

// Cancel
router.delete(
  "/:id",
  protect,
  authorizeRoles("admin", "doctor", "receptionist", "patient"),
  cancelAppointment
);

// Main CRUD
router
  .route("/")
  .get(  protect, getAllAppointments)
  .post( protect, authorizeRoles("admin", "receptionist", "patient"), bookAppointment);

router
  .route("/:id")
  .get( protect, getAppointmentById)
  .put( protect, authorizeRoles("admin", "receptionist"), updateAppointment);

module.exports = router;