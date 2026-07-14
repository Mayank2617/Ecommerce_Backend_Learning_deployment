const express = require('express');
const router = express.Router();
const orderController = require('../../controllers/orderController');
const { authenticate, authorize } = require('../../middleware/authMiddleware');
const { validate, validateQuery } = require('../../middleware/validateMiddleware');
const {
  createOrderSchema,
  verifyPaymentSchema,
  updateOrderStatusSchema,
  orderQuerySchema,
} = require('../../validations/orderValidation');

router.use(authenticate);

router.post('/', validate(createOrderSchema), orderController.createOrder);

router.post('/verify-payment', validate(verifyPaymentSchema), orderController.verifyPayment);

router.get('/', validateQuery(orderQuerySchema), orderController.getUserOrders);

router.get('/all', authorize('admin'), validateQuery(orderQuerySchema), orderController.getAllOrders);

router.get('/:id', orderController.getOrderById);

router.patch(
  '/:id/status',
  authorize('admin'),
  validate(updateOrderStatusSchema),
  orderController.updateOrderStatus
);

module.exports = router;
