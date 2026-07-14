const Joi = require('joi');

const signupSchema = Joi.object({
  name: Joi.string().min(2).max(50).required()
    .messages({ 'string.min': 'Name must be at least 2 characters' }),
  email: Joi.string().email().required()
    .messages({ 'string.email': 'Please provide a valid email address' }),
  password: Joi.string().min(6).max(30).required()
    .messages({ 'string.min': 'Password must be at least 6 characters' }),
  phone: Joi.string().pattern(/^[0-9]{10}$/).optional()
    .messages({ 'string.pattern.base': 'Phone number must be 10 digits' }),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required()
    .messages({ 'string.email': 'Please provide a valid email address' }),
  password: Joi.string().required()
    .messages({ 'any.required': 'Password is required' }),
});

const verifyOtpSchema = Joi.object({
  email: Joi.string().email().required(),
  otp: Joi.string().length(6).required()
    .messages({ 'string.length': 'OTP must be exactly 6 digits' }),
  purpose: Joi.string().valid('signup', 'login').required()
    .messages({ 'any.only': 'Purpose must be either "signup" or "login"' }),
});

const refreshTokenSchema = Joi.object({
  refreshToken: Joi.string().required()
    .messages({ 'any.required': 'Refresh token is required' }),
});

const forgotPasswordSchema = Joi.object({
  email: Joi.string().email().required()
    .messages({ 'string.email': 'Please provide a valid email address' }),
});

const resetPasswordSchema = Joi.object({
  email: Joi.string().email().required(),
  otp: Joi.string().length(6).required()
    .messages({ 'string.length': 'OTP must be exactly 6 digits' }),
  newPassword: Joi.string().min(6).max(30).required()
    .messages({ 'string.min': 'Password must be at least 6 characters' }),
});

module.exports = {
  signupSchema,
  loginSchema,
  verifyOtpSchema,
  refreshTokenSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
};
