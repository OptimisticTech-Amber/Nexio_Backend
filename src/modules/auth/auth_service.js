import { hashPassword, comparePassword } from "../../utils/hashedp.js";
import db from "../../config/db.js";
import {
  generateOTP,
  generatePasswordResetToken,
} from "../../utils/generateOtp.js";
import { sendOTPEmail, sendPasswordResetEmail } from "../../utils/mailer.js";
import { generateAccessToken, generateRefreshToken } from "../../config/jwt.js";

export const registerUser = async (email, password, name) => {
  try {
    const ExistingUser = await db.user.findUnique({
      where: {
        email,
      },
    });

    if (ExistingUser) {
      throw new Error("User already exists");
    }

    const hashedPassword = await hashPassword(password);

    const newUser = await db.user.create({
      data: {
        email,
        name,
        accounts: {
          create: {
            provider: "email",
            providerAccountId: email,
            password: hashedPassword,
          },
        },
      },
    });

    const accessToken = generateAccessToken(newUser.id);
    const refreshToken = generateRefreshToken(newUser.id);

    await db.session.create({
      data: {
        userId: newUser.id,
        refreshToken,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    return { user: newUser, accessToken, refreshToken };
  } catch (error) {
    throw error;
  }
};

export const loginUser = async ({ email, password }) => {
  const account = await db.account.findFirst({
    where: {
      provider: "email",
      providerAccountId: email,
    },
    include: { user: true },
  });

  if (!account) throw new Error("User not found");

  const valid = await comparePassword(password, account.password);
  if (!valid) throw new Error("Invalid credentials");

  const accessToken = generateAccessToken(account.user.id);
  const refreshToken = generateRefreshToken(account.user.id);

  await db.session.create({
    data: {
      userId: account.user.id,
      refreshToken,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });

  return { accessToken, refreshToken, user: account.user };
};

export const logoutUser = async (refreshToken) => {
  await db.session.deleteMany({
    where: { refreshToken },
  });

  return { message: "Logged out successfully" };
};

export const sendOTP = async (email) => {
  const code = generateOTP();

  await db.oTP.create({
    data: {
      email,
      code,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000), // 5 min
    },
  });

  await sendOTPEmail(email, code);

  return { message: "OTP sent" };
};

export const verifyOTP = async (code) => {
  const record = await db.oTP.findFirst({
    where: { code },
    orderBy: { createdAt: "desc" },
  });

  if (!record) throw new Error("Invalid OTP");
  if (record.expiresAt < new Date()) throw new Error("OTP expired");

  const user = await db.user.update({
    where: { email: record.email },
    data: { isVerified: true },
  });

  // Delete the used OTP
  await db.oTP.deleteMany({
    where: { email, code },
  });

  return { user };
};

// get profile

export const getProfile = async (userId) => {
  // Ensure userId is a string
  if (!userId || typeof userId !== "string") {
    throw new Error("Invalid user ID format");
  }
  const user = await db.user.findUnique({
    where: { id: userId },
  });
  if (!user) throw new Error("User not found");

  return user;
};

// UPDATE PROFILE
export const updateProfile = async (userId, data) => {
  return db.user.update({
    where: { id: userId },
    data,
  });
};

// update password

export const updatePassword = async (userId, currentPassword, newPassword) => {
  const account = await db.account.findFirst({
    where: {
      userId,
      provider: "email",
    },
  });

  if (!account) throw new Error("Email account not found");

  const valid = await comparePassword(currentPassword, account.password);
  if (!valid) throw new Error("Current password is incorrect");

  const hashedNewPassword = await hashPassword(newPassword);
  await db.account.update({
    where: { id: account.id },
    data: { password: hashedNewPassword },
  });
  return { message: "Password updated successfully" };
};

// forgot password

export const requestPasswordReset = async (email) => {
  const user = await db.user.findUnique({ where: { email } });

  if (!user) return { message: "If email exists, link sent" };

  const token = generatePasswordResetToken();

  await db.passwordResetToken.create({
    data: {
      userId: user.id,
      token,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    },
  });

  await sendPasswordResetEmail(email, token);

  return { message: "Reset link sent" };
};

export const resetPassword = async (token, newpassword) => {
  const record = await db.passwordResetToken.findUnique({
    where: { token },
    include: { user: true },
  });

  if (!record) throw new Error("Invalid token");
  if (record.expiresAt < new Date()) throw new Error("Token expired");

  const hashed = await hashPassword(newpassword);

  await db.account.updateMany({
    where: {
      userId: record.userId,
      provider: "email",
    },
    data: { password: hashed },
  });

  // delete token after use
  await db.passwordResetToken.delete({
    where: { token },
  });

  return { message: "Password reset successful" };
};
