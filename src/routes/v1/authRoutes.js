const express = require('express');
const router = express.Router();
const authController = require('../../controllers/authController');
const { validate } = require('../../middleware/validateMiddleware');
const { authenticate } = require('../../middleware/authMiddleware');
const {
  signupSchema,
  loginSchema,
  verifyOtpSchema,
  refreshTokenSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} = require('../../validations/authValidation');


router.post('/signup', validate(signupSchema), authController.signup);

router.post('/verify-otp', validate(verifyOtpSchema), authController.verifyOtp);

router.post('/login', validate(loginSchema), authController.login);

router.post('/refresh-token', validate(refreshTokenSchema), authController.refreshToken);

router.post('/forgot-password', validate(forgotPasswordSchema), authController.forgotPassword);

router.post('/reset-password', validate(resetPasswordSchema), authController.resetPassword);

router.post('/logout', authenticate, authController.logout);

module.exports = router;
