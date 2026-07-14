const Joi = require('joi');

const addToCartSchema = Joi.object({
  productId: Joi.number().integer().positive().required()
    .messages({ 'any.required': 'Product ID is required' }),
  quantity: Joi.number().integer().min(1).optional().default(1)
    .messages({ 'number.min': 'Quantity must be at least 1' }),
});

const updateCartItemSchema = Joi.object({
  quantity: Joi.number().integer().min(1).required()
    .messages({
      'any.required': 'Quantity is required',
      'number.min': 'Quantity must be at least 1',
    }),
});

module.exports = {
  addToCartSchema,
  updateCartItemSchema,
};
