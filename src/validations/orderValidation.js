const Joi = require('joi');


const createOrderSchema = Joi.object({
  addressId: Joi.number().integer().positive().required()
    .messages({ 'any.required': 'Delivery address is required' }),
  items: Joi.array().items(
    Joi.object({
      productId: Joi.number().integer().positive().required(),
      quantity: Joi.number().integer().min(1).required(),
    })
  ).optional(),
});

const verifyPaymentSchema = Joi.object({
  razorpay_order_id: Joi.string().required()
    .messages({ 'any.required': 'Razorpay order ID is required' }),
  razorpay_payment_id: Joi.string().required()
    .messages({ 'any.required': 'Razorpay payment ID is required' }),
  razorpay_signature: Joi.string().required()
    .messages({ 'any.required': 'Razorpay signature is required' }),
  orderId: Joi.number().integer().positive().required()
    .messages({ 'any.required': 'Order ID is required' }),
});

const updateOrderStatusSchema = Joi.object({
  status: Joi.string()
    .valid('confirmed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled')
    .required()
    .messages({
      'any.required': 'Order status is required',
      'any.only': 'Status must be one of: confirmed, shipped, out_for_delivery, delivered, cancelled',
    }),
});

const orderQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).optional().default(1),
  limit: Joi.number().integer().min(1).max(50).optional().default(10),
  status: Joi.string()
    .valid('pending', 'confirmed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled')
    .optional(),
});

module.exports = {
  createOrderSchema,
  verifyPaymentSchema,
  updateOrderStatusSchema,
  orderQuerySchema,
};
