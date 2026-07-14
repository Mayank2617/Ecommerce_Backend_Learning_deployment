const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { User } = require("../models");
const ApiError = require("../utils/ApiError");
const { sendOtpEmail } = require("../utils/emailSender");
const env = require("../config/env");

const generateOtp = () => {
  return crypto.randomInt(100000, 999999).toString();
};

const generateAccessToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    env.JWT_ACCESS_SECRET,
    { expiresIn: env.JWT_ACCESS_EXPIRY },
  );
};

const generateRefreshToken = (user) => {
  return jwt.sign({ id: user.id }, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRY,
  });
};

const signup = async ({ name, email, password, phone }) => {
  const existingUser = await User.findOne({ where: { email } });
  if (existingUser) {
    throw new ApiError(400, "User with this email already exists");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const otp = generateOtp();
  const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

  const user = await User.create({
    name,
    email,
    password: hashedPassword,
    phone: phone || null,
    otpCode: otp,
    otpExpiry,
  });

  await sendOtpEmail(email, otp);

  return {
    message: "Signup successful. OTP sent to your email for verification.",
    userId: user.id,
  };
};

const verifyOtp = async ({ email, otp, purpose }) => {
  const user = await User.findOne({ where: { email } });
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  if (user.otpCode !== otp) {
    throw new ApiError(400, "Invalid OTP");
  }

  if (new Date() > new Date(user.otpExpiry)) {
    throw new ApiError(400, "OTP has expired. Please request a new one.");
  }

  if (purpose === "signup") {
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    await user.update({
      isVerified: true,
      refreshToken,
      otpCode: null,
      otpExpiry: null,
    });

    return {
      message: "Email verified successfully. You are now logged in.",
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        profileImage: user.profileImage,
      },
    };
  }

  if (purpose === "login") {
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    await user.update({
      refreshToken,
      otpCode: null,
      otpExpiry: null,
    });

    return {
      message: "Login successful",
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        profileImage: user.profileImage,
      },
    };
  }
};

const login = async ({ email, password }) => {
  const user = await User.findOne({ where: { email } });
  if (!user) {
    throw new ApiError(401, "Invalid email or password");
  }

  if (!user.isVerified) {
    const otp = generateOtp();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);
    await user.update({ otpCode: otp, otpExpiry });
    await sendOtpEmail(email, otp);

    throw new ApiError(
      403,
      "Email not verified. A new OTP has been sent to your email.",
    );
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new ApiError(401, "Invalid email or password");
  }

  const otp = generateOtp();
  const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);

  await user.update({ otpCode: otp, otpExpiry });

  await sendOtpEmail(email, otp);

  return {
    message: "OTP sent to your email. Please verify to complete login.",
  };
};

const refreshAccessToken = async (token) => {
  try {
    const decoded = jwt.verify(token, env.JWT_REFRESH_SECRET);
    const user = await User.findByPk(decoded.id);
    if (!user || user.refreshToken !== token) {
      throw new ApiError(401, "Invalid refresh token");
    }
    const accessToken = generateAccessToken(user);
    return { accessToken };
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(401, "Invalid or expired refresh token");
  }
};

const logout = async (userId) => {
  await User.update({ refreshToken: null }, { where: { id: userId } });
  return { message: "Logged out successfully" };
};

const forgotPassword = async ({ email }) => {
  const user = await User.findOne({ where: { email } });
  if (!user) {
    throw new ApiError(404, "User not found");
  }
  
  const otp = generateOtp();
  const otpExpiry = new Date(Date.now() + 10 * 60 * 1000);
  
  await user.update({ otpCode: otp, otpExpiry });
  await sendOtpEmail(email, otp);
  
  return { message: "Password reset OTP sent to your email." };
};

const resetPassword = async ({ email, otp, newPassword }) => {
  const user = await User.findOne({ where: { email } });
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  if (user.otpCode !== otp) {
    throw new ApiError(400, "Invalid OTP");
  }

  if (new Date() > new Date(user.otpExpiry)) {
    throw new ApiError(400, "OTP has expired. Please request a new one.");
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);
  
  await user.update({
    password: hashedPassword,
    otpCode: null,
    otpExpiry: null
  });

  return { message: "Password reset successfully. You can now login with your new password." };
};

module.exports = {
  signup,
  verifyOtp,
  login,
  refreshAccessToken,
  logout,
  forgotPassword,
  resetPassword,
};
