const Joi = require("joi");

const addAddressSchema = Joi.object({
  fullName: Joi.string()
    .min(2)
    .max(100)
    .required()
    .messages({ "any.required": "Full name is required" }),
  phone: Joi.string()
    .pattern(/^[0-9]{10}$/)
    .required()
    .messages({
      "any.required": "Phone number is required",
      "string.pattern.base": "Phone number must be 10 digits",
    }),
  addressLine1: Joi.string()
    .min(5)
    .max(255)
    .required()
    .messages({ "any.required": "Address line 1 is required" }),
  addressLine2: Joi.string().max(255).optional().allow(""),
  city: Joi.string()
    .min(2)
    .max(100)
    .required()
    .messages({ "any.required": "City is required" }),
  state: Joi.string()
    .min(2)
    .max(100)
    .required()
    .messages({ "any.required": "State is required" }),
  pincode: Joi.string()
    .pattern(/^[0-9]{6}$/)
    .required()
    .messages({
      "any.required": "Pincode is required",
      "string.pattern.base": "Pincode must be 6 digits",
    }),
  isDefault: Joi.boolean().optional().default(false),
});

const updateAddressSchema = Joi.object({
  fullName: Joi.string().min(2).max(100).optional(),
  phone: Joi.string()
    .pattern(/^[0-9]{10}$/)
    .optional()
    .messages({ "string.pattern.base": "Phone number must be 10 digits" }),
  addressLine1: Joi.string().min(5).max(255).optional(),
  addressLine2: Joi.string().max(255).optional().allow(""),
  city: Joi.string().min(2).max(100).optional(),
  state: Joi.string().min(2).max(100).optional(),
  pincode: Joi.string()
    .pattern(/^[0-9]{6}$/)
    .optional()
    .messages({ "string.pattern.base": "Pincode must be 6 digits" }),
  isDefault: Joi.boolean().optional(),
})
  .min(1)
  .messages({ "object.min": "At least one field is required for update" });

module.exports = {
  addAddressSchema,
  updateAddressSchema,
};
