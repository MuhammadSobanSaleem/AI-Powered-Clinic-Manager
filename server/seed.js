require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./models/User");
const Patient = require("./models/Patient");

const users = [
  {
    name: "Admin User",
    email: "admin@clinic.com",
    password: "Admin@123",
    role: "admin",
    subscriptionPlan: "pro",
  },
  {
    name: "Dr. Sarah Johnson",
    email: "doctor@clinic.com",
    password: "Doctor@123",
    role: "doctor",
    subscriptionPlan: "pro",
  },
  {
    name: "Ali Receptionist",
    email: "reception@clinic.com",
    password: "Reception@123",
    role: "receptionist",
    subscriptionPlan: "free",
  },
  {
    name: "John Patient",
    email: "patient@clinic.com",
    password: "Patient@123",
    role: "patient",
    subscriptionPlan: "free",
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to MongoDB");

    let adminUser = null;

    for (const userData of users) {
      const exists = await User.findOne({ email: userData.email });
      if (exists) {
        console.log(`⚠️  Already exists: ${userData.email} (${userData.role})`);
        if (userData.role === "admin") adminUser = exists;
        continue;
      }

      const user = await User.create(userData);
      console.log(`✅ Created [${userData.role}]: ${userData.email} / ${userData.password}`);

      if (userData.role === "admin") adminUser = user;

      // Auto-create Patient profile for the patient seed user
      if (userData.role === "patient") {
        const existingProfile = await Patient.findOne({ linkedUser: user._id });
        if (!existingProfile) {
          await Patient.create({
            name: user.name,
            age: 30,
            gender: "male",
            contact: {
              phone: "03001234567",
              email: user.email,
            },
            bloodGroup: "O+",
            medicalHistory: "No known allergies",
            linkedUser: user._id,
            createdBy: adminUser?._id || user._id,
          });
          console.log(`✅ Created Patient profile for: ${user.email}`);
        }
      }
    }

    console.log("\n🎉 Seed complete! Login with:");
    console.log("  Admin:        admin@clinic.com       / Admin@123");
    console.log("  Doctor:       doctor@clinic.com      / Doctor@123");
    console.log("  Receptionist: reception@clinic.com   / Reception@123");
    console.log("  Patient:      patient@clinic.com     / Patient@123\n");

    await mongoose.disconnect();
  } catch (err) {
    console.error("❌ Seed error:", err.message);
    process.exit(1);
  }
}

seed();
