const DiagnosisLog = require("../models/DiagnosisLog");
const Patient = require("../models/Patient");
const Appointment = require("../models/Appointment");
const Prescription = require("../models/Prescription");
const { checkSymptoms, explainPrescription, flagRisks } = require("../utils/aiService");

// @desc    AI symptom checker
// @route   POST /api/ai/symptom-check
// @access  Private/Doctor
const symptomCheck = async (req, res, next) => {
  try {
    const { patientId, appointmentId, symptoms, age, gender, history } = req.body;

    if (!symptoms || symptoms.length === 0) {
      return res.status(400).json({ message: "At least one symptom is required" });
    }

    const aiResult = await checkSymptoms({ symptoms, age, gender, history });

    // Save diagnosis log regardless of AI success
    const log = await DiagnosisLog.create({
      patient:     patientId,
      doctor:      req.user._id,
      appointment: appointmentId,
      symptoms,
      age,
      gender,
      history,
      aiResponse:  aiResult.success ? aiResult.data : null,
      riskLevel:   aiResult.success ? aiResult.data.riskLevel : null,
      aiFailed:    !aiResult.success,
    });

    if (!aiResult.success) {
      return res.status(200).json({
        success: true,
        aiFailed: true,
        message: "AI service unavailable. Diagnosis log saved.",
        log,
      });
    }

    res.status(200).json({
      success: true,
      aiFailed: false,
      result: aiResult.data,
      log,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    AI prescription explanation
// @route   POST /api/ai/explain-prescription
// @access  Private/Doctor
const explainPrescriptionAI = async (req, res, next) => {
  try {
    const { prescriptionId } = req.body;

    const prescription = await Prescription.findById(prescriptionId)
      .populate("patient", "name age gender")
      .populate("doctor",  "name email");

    if (!prescription) {
      return res.status(404).json({ message: "Prescription not found" });
    }

    if (prescription.doctor._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Access denied" });
    }

    const aiResult = await explainPrescription({
      medicines:  prescription.medicines,
      diagnosis:  prescription.diagnosis,
      notes:      prescription.notes,
    });

    if (!aiResult.success) {
      return res.status(200).json({
        success: true,
        aiFailed: true,
        message: "AI service unavailable. Please try again later.",
      });
    }

    // Save explanation to prescription
    prescription.aiExplanation = JSON.stringify(aiResult.data);
    await prescription.save();

    res.status(200).json({
      success: true,
      aiFailed: false,
      result: aiResult.data,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    AI risk flagging
// @route   POST /api/ai/flag-risks
// @access  Private/Doctor
const flagPatientRisks = async (req, res, next) => {
  try {
    const { patientId } = req.body;

    const patient = await Patient.findById(patientId);
    if (!patient) {
      return res.status(404).json({ message: "Patient not found" });
    }

    // Gather all symptoms from diagnosis logs
    const diagnosisLogs = await DiagnosisLog.find({ patient: patientId }).sort("-createdAt");

    if (diagnosisLogs.length === 0) {
      return res.status(400).json({ message: "No diagnosis history found for this patient" });
    }

    const allSymptoms = [...new Set(diagnosisLogs.flatMap((log) => log.symptoms))];

    const aiResult = await flagRisks({
      symptoms: allSymptoms,
      history:  patient.medicalHistory,
    });

    if (!aiResult.success) {
      return res.status(200).json({
        success: true,
        aiFailed: true,
        message: "AI service unavailable. Please try again later.",
      });
    }

    res.status(200).json({
      success: true,
      aiFailed: false,
      result: aiResult.data,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all diagnosis logs
// @route   GET /api/ai/diagnosis-logs
// @access  Private/Doctor/Admin
const getDiagnosisLogs = async (req, res, next) => {
  try {
    let filter = {};
    if (req.user.role === "doctor") filter.doctor = req.user._id;

    const logs = await DiagnosisLog.find(filter)
      .populate("patient", "name age gender")
      .populate("doctor",  "name email")
      .sort("-createdAt");

    res.status(200).json({ success: true, count: logs.length, logs });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single diagnosis log
// @route   GET /api/ai/diagnosis-logs/:id
// @access  Private/Doctor/Admin
const getDiagnosisLogById = async (req, res, next) => {
  try {
    const log = await DiagnosisLog.findById(req.params.id)
      .populate("patient",     "name age gender contact")
      .populate("doctor",      "name email")
      .populate("appointment");

    if (!log) {
      return res.status(404).json({ message: "Diagnosis log not found" });
    }

    if (
      req.user.role === "doctor" &&
      log.doctor._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: "Access denied" });
    }

    res.status(200).json({ success: true, log });
  } catch (error) {
    next(error);
  }
};

// @desc    Predictive analytics (most common diseases, patient load)
// @route   GET /api/ai/analytics
// @access  Private/Admin
const getPredictiveAnalytics = async (req, res, next) => {
  try {
    // Most common symptoms this month
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const symptomAggregation = await DiagnosisLog.aggregate([
      { $match: { createdAt: { $gte: startOfMonth } } },
      { $unwind: "$symptoms" },
      { $group: { _id: "$symptoms", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    // Risk level distribution
    const riskDistribution = await DiagnosisLog.aggregate([
      { $match: { riskLevel: { $exists: true, $ne: null } } },
      { $group: { _id: "$riskLevel", count: { $sum: 1 } } },
    ]);

    // Patient load per month (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const patientLoad = await Appointment.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year:  { $year:  "$createdAt" },
            month: { $month: "$createdAt" },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]);

    // Doctor performance (completed appointments)
    const doctorPerformance = await Appointment.aggregate([
      { $match: { status: "completed" } },
      { $group: { _id: "$doctor", completedCount: { $sum: 1 } } },
      { $sort: { completedCount: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from:         "users",
          localField:   "_id",
          foreignField: "_id",
          as:           "doctor",
        },
      },
      { $unwind: "$doctor" },
      {
        $project: {
          "doctor.name":  1,
          "doctor.email": 1,
          completedCount: 1,
        },
      },
    ]);

    res.status(200).json({
      success: true,
      analytics: {
        topSymptoms:       symptomAggregation,
        riskDistribution,
        patientLoad,
        doctorPerformance,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  symptomCheck,
  explainPrescriptionAI,
  flagPatientRisks,
  getDiagnosisLogs,
  getDiagnosisLogById,
  getPredictiveAnalytics,
};