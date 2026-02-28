const express = require("express");
const router = express.Router();
const {
  symptomCheck,
  explainPrescriptionAI,
  flagPatientRisks,
  getDiagnosisLogs,
  getDiagnosisLogById,
  getPredictiveAnalytics,
} = require("../controllers/ai.controller");
const { protect } = require("../middleware/auth.middleware");
const { authorizeRoles, requirePro } = require("../middleware/role.middleware");

// Predictive analytics (admin only)
router.get(
  "/analytics",
  protect,
  authorizeRoles("admin"),
  getPredictiveAnalytics
);

// Diagnosis logs
router.get(
  "/diagnosis-logs",
  protect,
  authorizeRoles("admin", "doctor"),
  getDiagnosisLogs
);

router.get(
  "/diagnosis-logs/:id",
  protect,
  authorizeRoles("admin", "doctor"),
  getDiagnosisLogById
);

// AI features (doctor only + pro plan)
router.post(
  "/symptom-check",
  protect,
  authorizeRoles("doctor"),
  symptomCheck
);

router.post(
  "/explain-prescription",
  protect,
  authorizeRoles("doctor"),
  requirePro,
  explainPrescriptionAI
);

router.post(
  "/flag-risks",
  protect,
  authorizeRoles("doctor"),
  requirePro,
  flagPatientRisks
);

module.exports = router;