const Patient = require("../models/Patient");
const Appointment = require("../models/Appointment");
const Prescription = require("../models/Prescription");
const DiagnosisLog = require("../models/DiagnosisLog");

// @desc    Get my own patient profile (for patients)
// @route   GET /api/patients/me
// @access  Private/Patient
const getMyProfile = async (req, res, next) => {
  try {
    const patient = await Patient.findOne({ linkedUser: req.user._id });
    if (!patient) {
      return res.status(404).json({ message: "Patient profile not found" });
    }
    res.status(200).json({ success: true, patient });
  } catch (error) {
    next(error);
  }
};

// @desc    Create patient
// @route   POST /api/patients
// @access  Private/Admin/Receptionist
const createPatient = async (req, res, next) => {
  try {
    const { name, age, gender, contact, bloodGroup, medicalHistory, linkedUser } = req.body;

    const patient = await Patient.create({
      name,
      age,
      gender,
      contact,
      bloodGroup,
      medicalHistory,
      linkedUser,
      createdBy: req.user._id,
    });

    res.status(201).json({ success: true, patient });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all patients
// @route   GET /api/patients
// @access  Private/Admin/Doctor/Receptionist
const getAllPatients = async (req, res, next) => {
  try {
    const { search } = req.query;

    const filter = search
      ? { name: { $regex: search, $options: "i" } }
      : {};

    const patients = await Patient.find(filter)
      .populate("createdBy", "name email role")
      .sort("-createdAt");

    res.status(200).json({ success: true, count: patients.length, patients });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single patient
// @route   GET /api/patients/:id
// @access  Private
const getPatientById = async (req, res, next) => {
  try {
    const patient = await Patient.findById(req.params.id).populate(
      "createdBy",
      "name email role"
    );

    if (!patient) {
      return res.status(404).json({ message: "Patient not found" });
    }

    // Patient role can only view their own profile
    if (
      req.user.role === "patient" &&
      patient.linkedUser?.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: "Access denied" });
    }

    res.status(200).json({ success: true, patient });
  } catch (error) {
    next(error);
  }
};

// @desc    Update patient
// @route   PUT /api/patients/:id
// @access  Private/Admin/Receptionist
const updatePatient = async (req, res, next) => {
  try {
    const { name, age, gender, contact, bloodGroup, medicalHistory } = req.body;

    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({ message: "Patient not found" });
    }

    patient.name          = name          || patient.name;
    patient.age           = age           || patient.age;
    patient.gender        = gender        || patient.gender;
    patient.contact       = contact       || patient.contact;
    patient.bloodGroup    = bloodGroup    || patient.bloodGroup;
    patient.medicalHistory = medicalHistory || patient.medicalHistory;

    const updated = await patient.save();

    res.status(200).json({ success: true, patient: updated });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete patient
// @route   DELETE /api/patients/:id
// @access  Private/Admin
const deletePatient = async (req, res, next) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({ message: "Patient not found" });
    }

    await patient.deleteOne();

    res.status(200).json({ success: true, message: "Patient deleted successfully" });
  } catch (error) {
    next(error);
  }
};

// @desc    Get full medical history timeline of a patient
// @route   GET /api/patients/:id/history
// @access  Private
const getPatientHistory = async (req, res, next) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({ message: "Patient not found" });
    }

    // Patient role can only view their own history
    if (
      req.user.role === "patient" &&
      patient.linkedUser?.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: "Access denied" });
    }

    const [appointments, prescriptions, diagnosisLogs] = await Promise.all([
      Appointment.find({ patient: req.params.id })
        .populate("doctor", "name email")
        .sort("-date"),

      Prescription.find({ patient: req.params.id })
        .populate("doctor", "name email")
        .sort("-createdAt"),

      DiagnosisLog.find({ patient: req.params.id })
        .populate("doctor", "name email")
        .sort("-createdAt"),
    ]);

    res.status(200).json({
      success: true,
      history: {
        patient,
        appointments,
        prescriptions,
        diagnosisLogs,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createPatient,
  getAllPatients,
  getPatientById,
  updatePatient,
  deletePatient,
  getPatientHistory,
  getMyProfile,
};