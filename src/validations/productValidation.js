const Joi = require('joi');

const createProductSchema = Joi.object({
  name: Joi.string().min(2).max(200).required()
    .messages({ 'any.required': 'Product name is required' }),
  description: Joi.string().max(2000).optional().allow(''),
  price: Joi.number().positive().precision(2).required()
    .messages({ 'number.positive': 'Price must be a positive number' }),
  stock: Joi.number().integer().min(0).optional().default(0)
    .messages({ 'number.min': 'Stock cannot be negative' }),
  category: Joi.string().max(100).optional().allow(''),
  isVisible: Joi.boolean().optional().default(true),
});

const updateProductSchema = Joi.object({
  name: Joi.string().min(2).max(200).optional(),
  description: Joi.string().max(2000).optional().allow(''),
  price: Joi.number().positive().precision(2).optional(),
  stock: Joi.number().integer().min(0).optional(),
  category: Joi.string().max(100).optional().allow(''),
  isVisible: Joi.boolean().optional(),
}).min(1).messages({ 'object.min': 'At least one field is required for update' });

const productQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).optional().default(1),
  limit: Joi.number().integer().min(1).max(50).optional().default(10),
  search: Joi.string().max(200).optional().allow(''),
  category: Joi.string().max(100).optional().allow(''),
  sortBy: Joi.string().valid('name', 'price', 'createdAt').optional().default('createdAt'),
  sortOrder: Joi.string().valid('ASC', 'DESC', 'asc', 'desc').optional().default('DESC'),
});

const updateStockSchema = Joi.object({
  stock: Joi.number().integer().min(0).required()
    .messages({ 'any.required': 'Stock value is required' }),
});

const updateVisibilitySchema = Joi.object({
  isVisible: Joi.boolean().required()
    .messages({ 'any.required': 'isVisible field is required' }),
});

module.exports = {
  createProductSchema,
  updateProductSchema,
  productQuerySchema,
  updateStockSchema,
  updateVisibilitySchema,
};
