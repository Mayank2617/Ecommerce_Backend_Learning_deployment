const express = require('express');
const router = express.Router();
const addressController = require('../../controllers/addressController');
const { authenticate } = require('../../middleware/authMiddleware');
const { validate } = require('../../middleware/validateMiddleware');
const { addAddressSchema, updateAddressSchema } = require('../../validations/addressValidation');

router.use(authenticate);

router.get('/', addressController.getAddresses);

router.post('/', validate(addAddressSchema), addressController.addAddress);

router.put('/:id', validate(updateAddressSchema), addressController.updateAddress);

router.delete('/:id', addressController.deleteAddress);

router.patch('/:id/default', addressController.setDefaultAddress);

module.exports = router;
