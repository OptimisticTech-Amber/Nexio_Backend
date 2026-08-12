import {
  register,
  login,
  sendOTPController,
  verifyOTPController,
  getUserProfile,
  updateUserPassword,
  updateUserProfile,
  forgotPasswordReset,
  resetPasswordWithToken,
  getRefreshToken,
  logout,
} from "./auth_controller.js";
import express from "express";
import { protect } from "../../middleware/auth_middleware.js";
const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.post("/send-otp", sendOTPController);
router.post("/verify-otp", verifyOTPController);
router.get("/userProfile", protect, getUserProfile);
router.put("/update-password", protect, updateUserPassword);
router.put("/update-profile", protect, updateUserProfile);
router.post("/forgot-password", forgotPasswordReset);
router.post("/reset-password", resetPasswordWithToken);
router.get("/generateAccessToken",getRefreshToken)
router.post("/logout", protect, logout);

export default router;
