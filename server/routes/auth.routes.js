const express = require("express");
const router = express.Router();
const {
  register,
  login,
  getMe,
  changePassword,
} = require("../controllers/auth.controller");
const { protect } = require("../middleware/auth.middleware");

// Async error wrapper
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

router.post("/register", asyncHandler(register));
router.post("/login",    asyncHandler(login));
router.get( "/me",       protect, asyncHandler(getMe));
router.put( "/change-password", protect, asyncHandler(changePassword));

module.exports = router;