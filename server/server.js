const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

dotenv.config();
connectDB();

const app = express();

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api/auth",        require("./routes/auth.routes"));
app.use("/api/users",       require("./routes/user.routes"));
app.use("/api/patients",    require("./routes/patient.routes"));
app.use("/api/appointments",require("./routes/appointment.routes"));
app.use("/api/prescriptions",require("./routes/prescription.routes"));
app.use("/api/ai",          require("./routes/ai.routes"));

// Health check
app.get("/", (req, res) => res.send("API is running..."));

// Global error handler (MUST come before 404 handler)
app.use((err, req, res, next) => {
  console.error("Error:", err);
  const status = err.status || err.statusCode || 500;
  const message = err.message || "Internal Server Error";
  
  res.status(status).json({
    success: false,
    message: message,
    ...(process.env.NODE_ENV === "development" && { error: err.stack }),
  });
});

// 404 handler (MUST come after error handler)
app.use((req, res) => {
  return res.status(404).json({ message: "Route not found" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));