const userService = require('../services/userService');
const asyncHandler = require('../utils/asyncHandler');

const getProfile = asyncHandler(async (req, res) => {
  const user = await userService.getProfile(req.user.id);
  res.status(200).json({ success: true, user });
});

const updateProfile = asyncHandler(async (req, res) => {
  const updateData = { ...req.body };

  if (req.file) {
    updateData.profileImage = `/uploads/profiles/${req.file.filename}`;
  } else if (req.body.removeImage === 'true') {
    updateData.profileImage = null;
  }

  const user = await userService.updateProfile(req.user.id, updateData);
  res.status(200).json({ success: true, message: 'Profile updated successfully', user });
});

module.exports = {
  getProfile,
  updateProfile,
};
