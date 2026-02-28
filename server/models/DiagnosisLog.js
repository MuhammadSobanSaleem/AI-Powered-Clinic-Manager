const mongoose = require("mongoose");

const diagnosisLogSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: [true, "Patient is required"],
    },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Doctor is required"],
    },
    appointment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Appointment",
    },
    symptoms: {
      type: [String],
      validate: {
        validator: (val) => val.length > 0,
        message: "At least one symptom is required",
      },
    },
    age: {
      type: Number,
      required: [true, "Age is required"],
    },
    gender: {
      type: String,
      enum: ["male", "female", "other"],
      required: [true, "Gender is required"],
    },
    history: {
      type: String,
      trim: true,
    },
    aiResponse: {
      possibleConditions: [String],
      riskLevel: {
        type: String,
        enum: ["low", "moderate", "high"],
      },
      suggestedTests: [String],
      summary: String,
    },
    riskLevel: {
      type: String,
      enum: ["low", "moderate", "high"],
    },
    aiFailed: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("DiagnosisLog", diagnosisLogSchema);