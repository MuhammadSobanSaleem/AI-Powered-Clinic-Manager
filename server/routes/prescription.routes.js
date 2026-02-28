const express = require("express");
const router = express.Router();
const {
  createPrescription,
  getAllPrescriptions,
  getPrescriptionById,
  updatePrescription,
  deletePrescription,
  regeneratePDF,
} = require("../controllers/prescription.controller");
const { protect } = require("../middleware/auth.middleware");
const { authorizeRoles } = require("../middleware/role.middleware");

// Regenerate PDF
router.post(
  "/:id/generate-pdf",
  protect,
  authorizeRoles("admin", "doctor", "patient"),
  regeneratePDF
);

// Main CRUD
router
  .route("/")
  .get(  protect, getAllPrescriptions)
  .post( protect, authorizeRoles("doctor"), createPrescription);

router
  .route("/:id")
  .get(    protect, getPrescriptionById)
  .put(    protect, authorizeRoles("doctor"),       updatePrescription)
  .delete( protect, authorizeRoles("admin", "doctor"), deletePrescription);

module.exports = router;