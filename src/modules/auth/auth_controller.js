import {
  registerUser,
  loginUser,
  sendOTP,
  verifyOTP,
  getProfile,
  updatePassword,
  updateProfile,
  resetPassword,
  requestPasswordReset,
  logoutUser,
} from "./auth_service.js";
import { generateAccessToken } from "../../config/jwt.js";
import jwt from "jsonwebtoken";
export const register = async (req, res) => {
  try {
    const { email, password, name } = req.body ?? {};
    if (!email || !password || !name) {
      return res.status(400).json({ error: "All fields are required" });
    }
    const { user, accessToken, refreshToken } = await registerUser(
      email,
      password,
      name,
    );
    const otp = await sendOTP(email);
    console.log(`OTP for ${email}: ${otp.message}`); // For testing, log the OTP to the console

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });
    return res.status(201).json({
      message: "User registered. Please verify with OTP sent to your email.",
      user,
      accessToken,
      refreshToken,
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body ?? {};
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }
    const { accessToken, refreshToken, user } = await loginUser({
      email,
      password,
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: true,
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    res.status(200).json({ accessToken, user });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

export const logout = async (req, res) => {
  try {
    const { refreshToken } = req.cookies;

    await logoutUser(refreshToken);

    res.clearCookie("refreshToken");

    res.status(200).json({ message: "Logged out" });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const sendOTPController = async (req, res) => {
  try {
    const { email } = req.body ?? {};
    if (!email) {
      return res.status(400).json({ error: "Email is required" });
    }
    await sendOTP(email);
    res.status(200).json({ message: "OTP sent to email" });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

export const verifyOTPController = async (req, res) => {
  try {
    const { code } = req.body ?? {};
    if (!code) {
      return res.status(400).json({ error: "OTP code is required" });
    }
    const { accessToken, refreshToken, user } = await verifyOTP(code);

    res.status(200).json({
      message: "OTP verified and signed in successfully",
      accessToken,
      user,
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// get Profile

export const getUserProfile = async (req, res) => {
  try {
    // Ensure userId is a string, not an object
    const userId =
      typeof req.user.id === "string" ? req.user.id : req.user.id?.id;
    if (!userId) {
      return res.status(400).json({ error: "Invalid user ID" });
    }
    const user = await getProfile(userId);
    res.status(200).json({ user });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// update password
export const updateUserPassword = async (req, res) => {
  try {
    const userId = req.user.id;
    const { currentPassword, newPassword } = req.body ?? {};
    if (!currentPassword || !newPassword) {
      return res
        .status(400)
        .json({ error: "Current and new passwords are required" });
    }
    const result = await updatePassword(userId, currentPassword, newPassword);
    if (result.error) {
      return res.status(400).json({ error: result.error });
    }
    res.status(200).json(result);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// update profile
export const updateUserProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, avatar } = req.body ?? {};
    if (!name && !avatar) {
      return res
        .status(400)
        .json({ error: "At least one field (name or avatar) is required" });
    }
    const updatedUser = await updateProfile(userId, { name, avatar });
    if (!updatedUser) {
      return res.status(400).json({ error: "Failed to update profile" });
    }
    res
      .status(200)
      .json({ message: "Profile updated successfully", user: updatedUser });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// forgot password

export const forgotPasswordReset = async (req, res) => {
  try {
     const { email } = req.body ?? {};
    if (!email) {
      return res.status(400).json({ error: "Email is required" });
    }
    
    const result = await requestPasswordReset(email);
    res.status(200).json({ message: "Password reset link sent to email" });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

export const resetPasswordWithToken = async (req, res) => {
  try {
    const { token, newPassword } = req.body ?? {};
    if (!token || !newPassword) {
      return res
        .status(400)
        .json({ error: "Token and new password are required" });
    }
    const result = await resetPassword(token, newPassword);
    res.status(200).json({ message: "Password reset successfully", result });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

export const getRefreshToken = (req, res) => {
  const refreshToken = req.cookies.refreshToken;
  if (!refreshToken) {
    return res.status(401).json({ error: "No refresh token provided" });
  }

  const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);

  const accessToken = generateAccessToken({ id: decoded.userId });

  res.status(200).json({ message: "Access token generated", accessToken });
};
