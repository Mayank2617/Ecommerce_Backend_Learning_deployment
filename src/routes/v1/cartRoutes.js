const express = require('express');
const router = express.Router();
const cartController = require('../../controllers/cartController');
const { authenticate } = require('../../middleware/authMiddleware');
const { validate } = require('../../middleware/validateMiddleware');
const { addToCartSchema, updateCartItemSchema } = require('../../validations/cartValidation');

router.use(authenticate);

router.get('/', cartController.getCart);

router.post('/', validate(addToCartSchema), cartController.addToCart);

router.put('/:id', validate(updateCartItemSchema), cartController.updateCartItem);

router.delete('/:id', cartController.removeCartItem);

router.delete('/', cartController.clearCart);

module.exports = router;
