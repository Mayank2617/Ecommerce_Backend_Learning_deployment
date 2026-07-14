const { User } = require('../models');
const ApiError = require('../utils/ApiError');

/**
 * Get user profile (excludes sensitive fields)
 */
const getProfile = async (userId) => {
  const user = await User.findByPk(userId, {
    attributes: { exclude: ['password', 'otpCode', 'otpExpiry', 'refreshToken'] },
  });

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  return user;
};

/**
 * Update user profile (name, phone, profile image)
 */
const updateProfile = async (userId, updateData) => {
  const user = await User.findByPk(userId);

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  await user.update(updateData);

  // Return updated user without sensitive fields
  const updatedUser = await User.findByPk(userId, {
    attributes: { exclude: ['password', 'otpCode', 'otpExpiry', 'refreshToken'] },
  });

  return updatedUser;
};

module.exports = {
  getProfile,
  updateProfile,
};
