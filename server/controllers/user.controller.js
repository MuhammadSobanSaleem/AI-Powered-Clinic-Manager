const User = require("../models/User");
const Patient = require("../models/Patient");

// @desc    Get own profile
// @route   GET /api/users/profile
// @access  Private
const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    res.status(200).json({ success: true, user });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users (admin only - or role-filtered for authenticated users)
// @route   GET /api/users
// @access  Private
const getAllUsers = async (req, res, next) => {
  try {
    const { role } = req.query;

    // Non-admins can only fetch a filtered list (e.g., doctors for booking)
    if (req.user.role !== "admin" && !role) {
      return res.status(403).json({ message: "Access denied" });
    }

    const filter = role ? { role } : {};

    const users = await User.find(filter).select("-password").sort("-createdAt");

    res.status(200).json({ success: true, count: users.length, users });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single user by ID
// @route   GET /api/users/:id
// @access  Private/Admin
const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select("-password");

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({ success: true, user });
  } catch (error) {
    next(error);
  }
};

// @desc    Create user (admin creates doctors/receptionists/patients)
// @route   POST /api/users
// @access  Private/Admin
const createUser = async (req, res, next) => {
  try {
    const { name, email, password, role, age, gender, phone } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const allowedRoles = ["doctor", "receptionist", "patient"];
    if (!allowedRoles.includes(role)) {
      return res.status(400).json({ message: "Invalid role specified" });
    }

    const user = await User.create({ name, email, password, role });

    // Auto-create Patient profile when admin creates a patient user
    if (role === "patient") {
      await Patient.create({
        name,
        age: age || 18,
        gender: gender || "other",
        contact: { phone: phone || "N/A", email },
        linkedUser: user._id,
        createdBy: req.user._id,
      });
    }

    res.status(201).json({
      success: true,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        subscriptionPlan: user.subscriptionPlan,
        isActive: user.isActive,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Private/Admin
const updateUser = async (req, res, next) => {
  try {
    const { name, email, role, isActive, subscriptionPlan } = req.body;

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Prevent updating own role/status as admin
    if (req.user._id.toString() === req.params.id) {
      return res
        .status(400)
        .json({ message: "Cannot update your own account from this route" });
    }

    user.name = name || user.name;
    user.email = email || user.email;
    user.role = role || user.role;
    user.subscriptionPlan = subscriptionPlan || user.subscriptionPlan;
    if (typeof isActive === "boolean") user.isActive = isActive;

    const updated = await user.save();

    res.status(200).json({
      success: true,
      user: {
        _id: updated._id,
        name: updated.name,
        email: updated.email,
        role: updated.role,
        subscriptionPlan: updated.subscriptionPlan,
        isActive: updated.isActive,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private/Admin
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (req.user._id.toString() === req.params.id) {
      return res
        .status(400)
        .json({ message: "Cannot delete your own account" });
    }

    await user.deleteOne();

    res.status(200).json({ success: true, message: "User deleted successfully" });
  } catch (error) {
    next(error);
  }
};

// @desc    Update own profile
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = async (req, res, next) => {
  try {
    const { name, email } = req.body;

    const user = await User.findById(req.user._id);

    user.name = name || user.name;
    user.email = email || user.email;

    const updated = await user.save();

    res.status(200).json({
      success: true,
      user: {
        _id: updated._id,
        name: updated.name,
        email: updated.email,
        role: updated.role,
        subscriptionPlan: updated.subscriptionPlan,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get analytics overview (admin only)
// @route   GET /api/users/analytics
// @access  Private/Admin
const getUserAnalytics = async (req, res, next) => {
  try {
    const totalUsers    = await User.countDocuments();
    const totalDoctors  = await User.countDocuments({ role: "doctor" });
    const totalPatients = await User.countDocuments({ role: "patient" });
    const totalReceptionists = await User.countDocuments({ role: "receptionist" });
    const proUsers      = await User.countDocuments({ subscriptionPlan: "pro" });

    res.status(200).json({
      success: true,
      analytics: {
        totalUsers,
        totalDoctors,
        totalPatients,
        totalReceptionists,
        proUsers,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProfile,
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  updateProfile,
  getUserAnalytics,
};