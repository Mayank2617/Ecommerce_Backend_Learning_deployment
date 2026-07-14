const Joi = require('joi');


const updateProfileSchema = Joi.object({
  name: Joi.string().min(2).max(50).optional(),
  phone: Joi.string().pattern(/^[0-9]{10}$/).optional().allow('', null)
    .messages({ 'string.pattern.base': 'Phone number must be 10 digits' }),
  removeImage: Joi.string().optional()
}).min(1).messages({ 'object.min': 'At least one field is required for update' });

module.exports = {
  updateProfileSchema,
};
