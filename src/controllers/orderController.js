const orderService = require('../services/orderService');
const asyncHandler = require('../utils/asyncHandler');

const createOrder = asyncHandler(async (req, res) => {
  const result = await orderService.createOrder(req.user.id, req.body);
  res.status(201).json({ success: true, ...result });
});

const verifyPayment = asyncHandler(async (req, res) => {
  const result = await orderService.verifyPayment(req.user.id, req.body);
  res.status(200).json({ success: true, ...result });
});


const getUserOrders = asyncHandler(async (req, res) => {
  const result = await orderService.getUserOrders(req.user.id, req.query);
  res.status(200).json({ success: true, ...result });
});


const getAllOrders = asyncHandler(async (req, res) => {
  const result = await orderService.getAllOrders(req.query);
  res.status(200).json({ success: true, ...result });
});

const getOrderById = asyncHandler(async (req, res) => {
  const isAdmin = req.user.role === 'admin';
  const order = await orderService.getOrderById(req.params.id, req.user.id, isAdmin);
  res.status(200).json({ success: true, order });
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const result = await orderService.updateOrderStatus(req.params.id, req.body.status);
  res.status(200).json({ success: true, ...result });
});

module.exports = {
  createOrder,
  verifyPayment,
  getUserOrders,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
};
