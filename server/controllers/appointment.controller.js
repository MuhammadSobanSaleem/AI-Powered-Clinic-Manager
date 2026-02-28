const Appointment = require("../models/Appointment");
const Patient = require("../models/Patient");
const User = require("../models/User");

// @desc    Book appointment
// @route   POST /api/appointments
// @access  Private/Receptionist/Patient
const bookAppointment = async (req, res, next) => {
  try {
    const { patient, doctor, date, timeSlot, reason } = req.body;

    // Verify patient exists
    const patientExists = await Patient.findById(patient);
    if (!patientExists) {
      return res.status(404).json({ message: "Patient not found" });
    }

    // Verify doctor exists and has doctor role
    const doctorExists = await User.findOne({ _id: doctor, role: "doctor" });
    if (!doctorExists) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    // Check for conflicting appointment
    const conflict = await Appointment.findOne({
      doctor,
      date: new Date(date),
      timeSlot,
      status: { $in: ["pending", "confirmed"] },
    });

    if (conflict) {
      return res.status(400).json({
        message: "This time slot is already booked for the selected doctor",
      });
    }

    const appointment = await Appointment.create({
      patient,
      doctor,
      date,
      timeSlot,
      reason,
      bookedBy: req.user._id,
    });

    await appointment.populate([
      { path: "patient", select: "name age gender" },
      { path: "doctor", select: "name email" },
      { path: "bookedBy", select: "name role" },
    ]);

    res.status(201).json({ success: true, appointment });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all appointments
// @route   GET /api/appointments
// @access  Private
const getAllAppointments = async (req, res, next) => {
  try {
    const { status, date } = req.query;
    let filter = {};

    // Role based filtering
    if (req.user.role === "doctor") {
      filter.doctor = req.user._id;
    } else if (req.user.role === "patient") {
      // Find patient profile linked to this user
      const patientProfile = await Patient.findOne({
        linkedUser: req.user._id,
      });
      if (!patientProfile) {
        return res.status(200).json({ success: true, count: 0, appointments: [] });
      }
      filter.patient = patientProfile._id;
    }

    if (status) filter.status = status;
    if (date) {
      const start = new Date(date);
      const end = new Date(date);
      end.setHours(23, 59, 59, 999);
      filter.date = { $gte: start, $lte: end };
    }

    const appointments = await Appointment.find(filter)
      .populate("patient", "name age gender contact")
      .populate("doctor", "name email")
      .populate("bookedBy", "name role")
      .sort({ date: -1 });

    res.status(200).json({
      success: true,
      count: appointments.length,
      appointments,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single appointment
// @route   GET /api/appointments/:id
// @access  Private
const getAppointmentById = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate("patient", "name age gender contact bloodGroup medicalHistory")
      .populate("doctor", "name email")
      .populate("bookedBy", "name role");

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    // Doctor can only view their own appointments
    if (
      req.user.role === "doctor" &&
      appointment.doctor._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: "Access denied" });
    }

    res.status(200).json({ success: true, appointment });
  } catch (error) {
    next(error);
  }
};

// @desc    Update appointment status
// @route   PUT /api/appointments/:id/status
// @access  Private/Admin/Doctor/Receptionist
const updateAppointmentStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    const validStatuses = ["pending", "confirmed", "completed", "cancelled"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status value" });
    }

    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    // Doctor can only update their own appointments
    if (
      req.user.role === "doctor" &&
      appointment.doctor.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({ message: "Access denied" });
    }

    appointment.status = status;
    await appointment.save();

    res.status(200).json({ success: true, appointment });
  } catch (error) {
    next(error);
  }
};

// @desc    Update appointment details
// @route   PUT /api/appointments/:id
// @access  Private/Admin/Receptionist
const updateAppointment = async (req, res, next) => {
  try {
    const { date, timeSlot, reason, notes } = req.body;

    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    if (appointment.status === "completed") {
      return res
        .status(400)
        .json({ message: "Cannot update a completed appointment" });
    }

    // Check for conflict if date or timeSlot is being changed
    if (date || timeSlot) {
      const conflict = await Appointment.findOne({
        _id: { $ne: appointment._id },
        doctor: appointment.doctor,
        date: new Date(date || appointment.date),
        timeSlot: timeSlot || appointment.timeSlot,
        status: { $in: ["pending", "confirmed"] },
      });

      if (conflict) {
        return res.status(400).json({
          message: "This time slot is already booked for the selected doctor",
        });
      }
    }

    appointment.date     = date     || appointment.date;
    appointment.timeSlot = timeSlot || appointment.timeSlot;
    appointment.reason   = reason   || appointment.reason;
    appointment.notes    = notes    || appointment.notes;

    const updated = await appointment.save();

    res.status(200).json({ success: true, appointment: updated });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel appointment
// @route   DELETE /api/appointments/:id
// @access  Private
const cancelAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    if (appointment.status === "completed") {
      return res
        .status(400)
        .json({ message: "Cannot cancel a completed appointment" });
    }

    appointment.status = "cancelled";
    await appointment.save();

    res.status(200).json({ success: true, message: "Appointment cancelled successfully" });
  } catch (error) {
    next(error);
  }
};

// @desc    Get doctor schedule (appointments grouped by date)
// @route   GET /api/appointments/schedule/:doctorId
// @access  Private/Admin/Doctor/Receptionist
const getDoctorSchedule = async (req, res, next) => {
  try {
    const doctor = await User.findOne({
      _id: req.params.doctorId,
      role: "doctor",
    });

    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    const appointments = await Appointment.find({
      doctor: req.params.doctorId,
      status: { $in: ["pending", "confirmed"] },
    })
      .populate("patient", "name age gender")
      .sort({ date: 1 });

    // Group by date
    const schedule = appointments.reduce((acc, appointment) => {
      const dateKey = new Date(appointment.date).toISOString().split("T")[0];
      if (!acc[dateKey]) acc[dateKey] = [];
      acc[dateKey].push(appointment);
      return acc;
    }, {});

    res.status(200).json({ success: true, schedule });
  } catch (error) {
    next(error);
  }
};

// @desc    Get appointment analytics
// @route   GET /api/appointments/analytics
// @access  Private/Admin/Doctor
const getAppointmentAnalytics = async (req, res, next) => {
  try {
    let filter = {};
    if (req.user.role === "doctor") filter.doctor = req.user._id;

    const total      = await Appointment.countDocuments(filter);
    const pending    = await Appointment.countDocuments({ ...filter, status: "pending" });
    const confirmed  = await Appointment.countDocuments({ ...filter, status: "confirmed" });
    const completed  = await Appointment.countDocuments({ ...filter, status: "completed" });
    const cancelled  = await Appointment.countDocuments({ ...filter, status: "cancelled" });

    // Monthly appointments (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthly = await Appointment.aggregate([
      {
        $match: {
          ...filter,
          createdAt: { $gte: sixMonthsAgo },
        },
      },
      {
        $group: {
          _id: {
            year:  { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]);

    res.status(200).json({
      success: true,
      analytics: { total, pending, confirmed, completed, cancelled, monthly },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  bookAppointment,
  getAllAppointments,
  getAppointmentById,
  updateAppointmentStatus,
  updateAppointment,
  cancelAppointment,
  getDoctorSchedule,
  getAppointmentAnalytics,
};