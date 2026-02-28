const Prescription = require("../models/Prescription");
const Patient = require("../models/Patient");
const { generatePrescriptionPDF } = require("../utils/generatePDF");
const { explainPrescription } = require("../utils/aiService");

// @desc    Create prescription
// @route   POST /api/prescriptions
// @access  Private/Doctor
const createPrescription = async (req, res, next) => {
  try {
    const { patient, appointment, medicines, diagnosis, notes } = req.body;

    const patientExists = await Patient.findById(patient);
    if (!patientExists) {
      return res.status(404).json({ message: "Patient not found" });
    }

    // AI explanation (graceful fallback)
    let aiExplanation = null;
    if (req.user.subscriptionPlan === "pro") {
      const aiResult = await explainPrescription({ medicines, diagnosis, notes });
      if (aiResult.success) {
        aiExplanation = JSON.stringify(aiResult.data);
      }
    }

    const prescription = await Prescription.create({
      patient,
      doctor: req.user._id,
      appointment,
      medicines,
      diagnosis,
      notes,
      aiExplanation,
    });

    await prescription.populate([
      { path: "patient", select: "name age gender contact" },
      { path: "doctor",  select: "name email" },
    ]);

    // Generate PDF in background (non-blocking)
    generatePrescriptionPDF(prescription)
      .then(async (pdfUrl) => {
        prescription.pdfUrl = pdfUrl;
        await prescription.save();
      })
      .catch((err) => console.error("PDF generation failed:", err.message));

    res.status(201).json({ success: true, prescription });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all prescriptions
// @route   GET /api/prescriptions
// @access  Private
const getAllPrescriptions = async (req, res, next) => {
  try {
    let filter = {};

    if (req.user.role === "doctor") {
      filter.doctor = req.user._id;
    } else if (req.user.role === "patient") {
      const patientProfile = await Patient.findOne({ linkedUser: req.user._id });
      if (!patientProfile) {
        return res.status(200).json({ success: true, count: 0, prescriptions: [] });
      }
      filter.patient = patientProfile._id;
    }

    const prescriptions = await Prescription.find(filter)
      .populate("patient", "name age gender")
      .populate("doctor",  "name email")
      .sort("-createdAt");

    res.status(200).json({
      success: true,
      count: prescriptions.length,
      prescriptions,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single prescription
// @route   GET /api/prescriptions/:id
// @access  Private
const getPrescriptionById = async (req, res, next) => {
  try {
    const prescription = await Prescription.findById(req.params.id)
      .populate("patient", "name age gender contact bloodGroup")
      .populate("doctor",  "name email")
      .populate("appointment");

    if (!prescription) {
      return res.status(404).json({ message: "Prescription not found" });
    }

    // Doctor can only view their own prescriptions
    if (
      req.user.role === "doctor" &&
      prescription.doctor._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: "Access denied" });
    }

    // Patient can only view their own prescriptions
    if (req.user.role === "patient") {
      const patientProfile = await Patient.findOne({ linkedUser: req.user._id });
      if (
        !patientProfile ||
        prescription.patient._id.toString() !== patientProfile._id.toString()
      ) {
        return res.status(403).json({ message: "Access denied" });
      }
    }

    res.status(200).json({ success: true, prescription });
  } catch (error) {
    next(error);
  }
};

// @desc    Update prescription
// @route   PUT /api/prescriptions/:id
// @access  Private/Doctor
const updatePrescription = async (req, res, next) => {
  try {
    const { medicines, diagnosis, notes } = req.body;

    const prescription = await Prescription.findById(req.params.id);
    if (!prescription) {
      return res.status(404).json({ message: "Prescription not found" });
    }

    if (prescription.doctor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Access denied" });
    }

    prescription.medicines  = medicines  || prescription.medicines;
    prescription.diagnosis  = diagnosis  || prescription.diagnosis;
    prescription.notes      = notes      || prescription.notes;

    // Regenerate AI explanation if medicines or diagnosis changed
    if ((medicines || diagnosis) && req.user.subscriptionPlan === "pro") {
      const aiResult = await explainPrescription({
        medicines: prescription.medicines,
        diagnosis: prescription.diagnosis,
        notes:     prescription.notes,
      });
      if (aiResult.success) {
        prescription.aiExplanation = JSON.stringify(aiResult.data);
      }
    }

    const updated = await prescription.save();

    // Regenerate PDF in background
    generatePrescriptionPDF(updated)
      .then(async (pdfUrl) => {
        updated.pdfUrl = pdfUrl;
        await updated.save();
      })
      .catch((err) => console.error("PDF regeneration failed:", err.message));

    res.status(200).json({ success: true, prescription: updated });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete prescription
// @route   DELETE /api/prescriptions/:id
// @access  Private/Admin/Doctor
const deletePrescription = async (req, res, next) => {
  try {
    const prescription = await Prescription.findById(req.params.id);
    if (!prescription) {
      return res.status(404).json({ message: "Prescription not found" });
    }

    if (
      req.user.role === "doctor" &&
      prescription.doctor.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: "Access denied" });
    }

    await prescription.deleteOne();

    res.status(200).json({ success: true, message: "Prescription deleted successfully" });
  } catch (error) {
    next(error);
  }
};

// @desc    Regenerate prescription PDF
// @route   POST /api/prescriptions/:id/generate-pdf
// @access  Private/Doctor/Patient
const regeneratePDF = async (req, res, next) => {
  try {
    const prescription = await Prescription.findById(req.params.id)
      .populate("patient", "name age gender")
      .populate("doctor",  "name email");

    if (!prescription) {
      return res.status(404).json({ message: "Prescription not found" });
    }

    const pdfUrl = await generatePrescriptionPDF(prescription);

    prescription.pdfUrl = pdfUrl;
    await prescription.save();

    res.status(200).json({ success: true, pdfUrl });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createPrescription,
  getAllPrescriptions,
  getPrescriptionById,
  updatePrescription,
  deletePrescription,
  regeneratePDF,
};