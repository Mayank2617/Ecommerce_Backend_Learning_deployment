const express = require('express');
const router = express.Router();
const userController = require('../../controllers/userController');
const { authenticate } = require('../../middleware/authMiddleware');
const { validate } = require('../../middleware/validateMiddleware');
const { uploadProfileImage } = require('../../middleware/uploadMiddleware');
const { updateProfileSchema } = require('../../validations/userValidation');

router.use(authenticate);

router.get('/profile', userController.getProfile);

router.put(
  '/profile',
  uploadProfileImage.single('profileImage'),
  validate(updateProfileSchema),
  userController.updateProfile
);

module.exports = router;
