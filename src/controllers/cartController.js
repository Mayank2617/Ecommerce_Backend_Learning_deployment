const cartService = require('../services/cartService');
const asyncHandler = require('../utils/asyncHandler');


const getCart = asyncHandler(async (req, res) => {
  const result = await cartService.getCart(req.user.id);
  res.status(200).json({ success: true, ...result });
});


const addToCart = asyncHandler(async (req, res) => {
  const result = await cartService.addToCart(req.user.id, req.body);
  res.status(201).json({ success: true, ...result });
});

const updateCartItem = asyncHandler(async (req, res) => {
  const result = await cartService.updateCartItem(req.user.id, req.params.id, req.body.quantity);
  res.status(200).json({ success: true, ...result });
});

const removeCartItem = asyncHandler(async (req, res) => {
  const result = await cartService.removeCartItem(req.user.id, req.params.id);
  res.status(200).json({ success: true, ...result });
});

const clearCart = asyncHandler(async (req, res) => {
  const result = await cartService.clearCart(req.user.id);
  res.status(200).json({ success: true, ...result });
});

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
};
